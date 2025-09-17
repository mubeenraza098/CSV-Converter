import multer from 'multer';
import pdfParse from 'pdf-parse';
import { Parser } from 'json2csv';
import fs from 'fs';
import path from 'path';

// Configure multer for file uploads
const upload = multer({ 
  dest: '/tmp/',
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Function to parse bank statement text into transactions
function parseTransactions(text) {
  const transactions = [];
  const lines = text.split('\n');
  
  // Common patterns for bank statements
  const datePattern = /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/;
  const amountPattern = /[\$\£\€]?[\-]?[\d,]+\.?\d{0,2}/g;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const dateMatch = line.match(datePattern);
    if (dateMatch) {
      // Extract amounts from the line
      const amounts = line.match(amountPattern);
      if (amounts && amounts.length > 0) {
        // Try to extract description (text between date and first amount)
        const dateIndex = line.indexOf(dateMatch[0]);
        const firstAmountIndex = line.indexOf(amounts[0]);
        
        let description = line.substring(dateIndex + dateMatch[0].length, firstAmountIndex).trim();
        if (!description) {
          description = "Transaction";
        }
        
        // Clean up amounts (remove currency symbols and parse)
        const cleanAmounts = amounts.map(amt => {
          return parseFloat(amt.replace(/[\$\£\€,]/g, '')) || 0;
        });
        
        transactions.push({
          date: dateMatch[0],
          description: description,
          amount: cleanAmounts[0] || 0,
          balance: cleanAmounts[1] || cleanAmounts[0] || 0
        });
      }
    }
  }
  
  // If no transactions found with date pattern, try alternative parsing
  if (transactions.length === 0) {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const amounts = line.match(amountPattern);
      
      if (amounts && line.length > 10) {
        transactions.push({
          date: `Line ${i + 1}`,
          description: line.substring(0, 50),
          amount: parseFloat(amounts[0].replace(/[\$\£\€,]/g, '')) || 0,
          balance: parseFloat(amounts[amounts.length - 1].replace(/[\$\£\€,]/g, '')) || 0
        });
      }
    }
  }
  
  return transactions;
}

// Function to convert transactions to CSV using json2csv
function transactionsToCSV(transactions) {
  if (transactions.length === 0) {
    return 'Date,Description,Amount,Balance\nNo transactions found,,0,0';
  }
  
  const fields = ['date', 'description', 'amount', 'balance'];
  const opts = { fields };
  
  try {
    const parser = new Parser(opts);
    const csv = parser.parse(transactions);
    return csv;
  } catch (err) {
    console.error('Error converting to CSV:', err);
    return 'Date,Description,Amount,Balance\nError converting data,,0,0';
  }
}

// Middleware to handle file upload
function runMiddleware(req, res, fn) {
  return new Promise((resolve, reject) => {
    fn(req, res, (result) => {
      if (result instanceof Error) {
        return reject(result);
      }
      return resolve(result);
    });
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Handle file upload
    await runMiddleware(req, res, upload.single('pdf'));

    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    // Read and parse PDF
    const dataBuffer = fs.readFileSync(req.file.path);
    const data = await pdfParse(dataBuffer);
    
    // Parse transactions from text
    const transactions = parseTransactions(data.text);
    
    // Convert to CSV
    const csvContent = transactionsToCSV(transactions);
    
    // Clean up uploaded file
    fs.unlinkSync(req.file.path);
    
    // Send CSV data
    res.json({
      success: true,
      csv: csvContent,
      transactionCount: transactions.length
    });

  } catch (error) {
    // Clean up file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    console.error('Conversion error:', error);
    res.status(500).json({ 
      error: 'Failed to convert PDF. Please ensure it\'s a valid bank statement.' 
    });
  }
}

export const config = {
  api: {
    bodyParser: false,
  },
}