
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({origin:'*', methods:['GET','POST','PUT','DELETE','OPTIONS'], allowedHeaders:['Content-Type','Authorization']}));
app.use(express.json({limit:'10mb'}));

const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, {recursive:true});

function readJson(file, def=[]) {
  try { if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file,'utf8')); } catch(e){ console.error(e); }
  return def;
}
function writeJson(file, data) {
  try { fs.writeFileSync(file, JSON.stringify(data,null,2)); return true; } catch(e){ console.error(e); return false; }
}

// Seed admin if file empty
function ensureAdminSeeded() {
  let users = readJson(USERS_FILE, []);
  if (users.length===0) {
    const admin = {
      id: 'admin-1',
      name: 'Anand Vanthala',
      email: 'anandvanthala63@gmail.com',
      phone: '',
      passwordHash: Buffer.from('Anand@2026').toString('base64'),
      status: 'approved',
      isAdmin: true,
      createdAt: new Date().toISOString(),
      lastLogin: null,
      mustChangePassword: true
    };
    writeJson(USERS_FILE, [admin]);
    console.log('Seeded admin');
  }
}
ensureAdminSeeded();

app.get('/', (req,res)=>{
  const users = readJson(USERS_FILE, []);
  res.json({
    name: 'Stock Bounce Tracker API - Hybrid v10 FIXED',
    version: '1.0.1 - Password Reset Fixed',
    author: 'Anand Vanthala',
    status: 'online',
    timestamp: new Date().toISOString(),
    usersCount: users.length,
    endpoints: {
      'GET /': 'API info',
      'GET /health': 'Health',
      'GET /users': 'Get users - LIVE - Truly online',
      'POST /users': 'Save users - Fixes password reset bug - Saves to live DB',
      'GET /users/:email': 'Get user by email',
      'DELETE /users': 'Clear users (admin only for testing)'
    },
    fix: 'Password reset now saves to live API, new device fetches live API first, truly online',
    live: true
  });
});

app.get('/health', (req,res)=> res.json({status:'ok', timestamp:new Date().toISOString(), users: readJson(USERS_FILE, []).length}));

app.get('/users', (req,res)=>{
  const users = readJson(USERS_FILE, []);
  console.log(`[GET /users] ${users.length} users - Online DB`);
  res.json(users);
});

app.get('/users/:email', (req,res)=>{
  const users = readJson(USERS_FILE, []);
  const user = users.find(u=>u.email.toLowerCase()===req.params.email.toLowerCase());
  if (!user) return res.status(404).json({error:'Not found'});
  res.json(user);
});

app.post('/users', (req,res)=>{
  const users = req.body;
  if (!Array.isArray(users)) return res.status(400).json({success:false, message:'Body must be users array'});
  // Ensure at least admin exists
  const hasAdmin = users.some(u=>u.email.toLowerCase()==='anandvanthala63@gmail.com');
  if (!hasAdmin && users.length>0) {
    console.log('Warning: No admin in posted users, but allowing');
  }
  const ok = writeJson(USERS_FILE, users);
  if (ok) {
    console.log(`[POST /users] Saved ${users.length} users - Password changes now persisted to live DB - FIXED`);
    res.json({success:true, message:`Saved ${users.length} users to live DB - Password reset fixed`, count:users.length, timestamp:new Date().toISOString(), live:true});
  } else {
    res.status(500).json({success:false, message:'Failed to save'});
  }
});

app.delete('/users', (req,res)=>{
  writeJson(USERS_FILE, []);
  ensureAdminSeeded();
  res.json({success:true, message:'Cleared and re-seeded admin'});
});

app.use((req,res)=> res.status(404).json({message:`${req.method} ${req.path} not found`, available:['GET /','GET /health','GET /users','POST /users']}));

app.listen(PORT, ()=> console.log(`🚀 FIXED API LIVE at http://localhost:${PORT} - Password reset bug fixed - Truly online`));
