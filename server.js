// server.js (complete) - includes Passport Google OAuth2
require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const bodyParser = require('body-parser');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;

const app = express();
const PORT = process.env.PORT || 3000;

// --- Basic middleware ---
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'devsecret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 day
}));

// initialize passport (after session)
app.use(passport.initialize());
app.use(passport.session());

// serve static front-end files (HTML/CSS/JS)
app.use(express.static(path.join(__dirname, './')));

// --- MongoDB connection ---
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// --- User schema/model ---
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, sparse: true },
  password: String,            // hashed password for local signup (may be undefined for Google-only)
  googleId: { type: String, unique: true, sparse: true },
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', userSchema);

// --- Passport serialize/deserialize ---
passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id).select('-password');
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

// --- Passport Google Strategy ---
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL || '/auth/google/callback'
},
async (accessToken, refreshToken, profile, done) => {
  try {
    // debug: print received Google profile
    console.log('GOOGLE DATA RECEIVED:', JSON.stringify(profile, null, 2));

    const googleId = profile.id;
    const email = (profile.emails && profile.emails[0] && profile.emails[0].value) || null;
    const name = profile.displayName || (profile.name && `${profile.name.givenName} ${profile.name.familyName}`) || 'User';

    // find user by googleId first, then by email
    let user = null;
    if (googleId) user = await User.findOne({ googleId });
    if (!user && email) user = await User.findOne({ email });

    if (user) {
      // link googleId if account exists without it
      if (!user.googleId && googleId) {
        user.googleId = googleId;
        await user.save();
      }
      return done(null, user);
    }

    // create new user
    const newUser = new User({ name, email, googleId });
    await newUser.save();
    console.log('NEW GOOGLE USER CREATED:', newUser.email || newUser._id);
    return done(null, newUser);
  } catch (err) {
    console.error('Error in GoogleStrategy:', err);
    return done(err, null);
  }
}));

// ----------------------
// Local signup/login routes
// ----------------------

// Signup
app.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) return res.status(400).send('Email and password required');

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).send('Email already registered');

    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashed });
    await user.save();

    // login user via passport/session
    req.login(user, (err) => {
      if (err) console.error('Login after signup error:', err);
      return res.redirect('/');
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).send('Server error');
  }
});

// Login
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).send('Email and password required');

    const user = await User.findOne({ email });
    if (!user) return res.status(401).send('Invalid credentials');

    const ok = await bcrypt.compare(password, user.password || '');
    if (!ok) return res.status(401).send('Invalid credentials');

    req.login(user, (err) => {
      if (err) {
        console.error('Login error:', err);
        return res.status(500).send('Login error');
      }
      return res.redirect('/');
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).send('Server error');
  }
});

// ----------------------
// Google OAuth routes
// ----------------------

// start Google OAuth
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// callback URL
app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/login.html' }),
  (req, res) => {
    // success
    res.redirect('/');
  }
);

// ----------------------
// Logout & profile
// ----------------------

app.get('/logout', (req, res, next) => {
  req.logout(function(err) {
    if (err) return next(err);
    req.session.destroy(() => res.redirect('/'));
  });
});

app.get('/profile', (req, res) => {
  if (!req.user) return res.status(401).send('Not logged in');
  const user = { id: req.user._id, name: req.user.name, email: req.user.email, googleId: req.user.googleId };
  res.json(user);
});

// ----------------------
// start server
// ----------------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  // quick env debug (helps confirm .env loaded)
  console.log('GOOGLE_CLIENT_ID=', process.env.GOOGLE_CLIENT_ID ? '[loaded]' : '[missing]');
  console.log('GOOGLE_CALLBACK_URL=', process.env.GOOGLE_CALLBACK_URL || 'not-set');
});
