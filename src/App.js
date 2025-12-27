import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AlertCircle, Check, Lock, User, Eye, EyeOff, Volume2, Globe, BarChart3, LogOut } from 'lucide-react';

const DB = {
  voters: [
    {
      aadhaar: '123456789012',
      voteId: 'VID001',
      phone: '9876543210',
      disabledCert: 'DC12345',
      hasVoted: false,
      loginCount: 0
    }
  ],
  candidates: Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    name: 'Candidate ' + (i + 1),
    party: 'Party ' + String.fromCharCode(65 + (i % 10)),
    votes: 0
  })),
  admin: {
    email: 'GovtVote@gmail.com',
    password: 'AbleVote2025#Admin',
    securityPin: '9876',
    hasViewedResults: false,
    loginAttempts: 0,
    lastActivity: Date.now(),
    lockedUntil: null,
    loginHistory: [],
    votingEnabled: false,
    votingStartTime: null,
    votingDuration: 24 * 60 * 60 * 1000
  },
  votes: [],
  logs: []
};

const AbleVote = () => {
  const [page, setPage] = useState('about');
  const [language, setLanguage] = useState('en');
  const [highContrast, setHighContrast] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  
  const [voterData, setVoterData] = useState({
    aadhaar: '',
    otp: '',
    voteId: '',
    phone: '',
    disabledCert: ''
  });
  const [currentVoter, setCurrentVoter] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [voteReceipt, setVoteReceipt] = useState('');
  
  const [adminData, setAdminData] = useState({
    email: '',
    password: '',
    otp: '',
    securityPin: ''
  });
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [adminStep, setAdminStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [captcha, setCaptcha] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [sessionTimeout, setSessionTimeout] = useState(null);
  const [lastActivity, setLastActivity] = useState(Date.now());
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [countdownTime, setCountdownTime] = useState(null);

  // Enhanced chatbot state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { from: 'bot', text: 'Hi! I\'m your voting assistant. I can help you in any language. Ask me anything about voting!', video: null }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [currentVideo, setCurrentVideo] = useState(null);

const translations = {
    en: {
      title: 'AbleVote',
      subtitle: 'Online Voting System for Disabled People',
      about: 'About AbleVote',
      aboutText: 'AbleVote is an accessible online voting platform designed specifically for differently-abled citizens.',
      login: 'Voter Login',
      adminLogin: 'Admin Login',
      vote: 'Vote',
      submit: 'Submit Vote',
      confirm: 'Confirm',
      logout: 'Logout',
      results: 'View Results',
      aadhaar: 'Aadhaar Number',
      voteId: 'Vote ID',
      phone: 'Phone Number',
      disabledCert: 'Disabled Certificate',
      otp: 'OTP',
      email: 'Email',
      password: 'Password',
      captcha: 'Enter CAPTCHA',
      features: 'Key Features',
      secure: 'Secure',
      accessible: 'Accessible',
      verified: 'Verified',
      selectCandidate: 'Select a Candidate',
      confirmVote: 'Confirm Your Vote',
      voteSuccess: 'Vote Submitted Successfully',
      receiptCode: 'Receipt Code',
      backHome: 'Back to Home',
      sendOTP: 'Send OTP',
      verifyOTP: 'Verify OTP',
      verification: 'Verification',
      candidate: 'Candidate',
      party: 'Party',
      exit: 'Exit',
      dashboard: 'Admin Dashboard',
      session: 'Session expires in 5 min',
      totalVoters: 'Total Voters',
      votesCast: 'Votes Cast',
      turnout: 'Turnout',
      votingStatus: 'Voting Status',
      active: 'Active',
      notStarted: 'Not Started',
      timeRemaining: 'Time Remaining',
      enableVoting: 'Enable Voting (24h)',
      securityLogs: 'Security Logs (Recent 5)',
      loginHistory: 'Login History',
      alreadyViewed: 'Already Viewed',
      resultsOnce: '⚠️ Results can only be viewed once for security',
      votingResults: 'Voting Results',
      votes: 'votes',
      backDashboard: 'Back to Dashboard',
      step: 'Step',
      continue: 'Continue',
      verifyPIN: 'Verify PIN & Login',
      back: '← Back',
      mfAuth: 'Multi-Factor Authentication',
      enterOTP: 'Enter 6-Digit OTP',
      otpSent: 'An OTP has been sent to your registered email and phone number',
      validFor: 'Valid for 5 minutes',
      securityPIN: 'Security PIN',
      finalStep: 'Final step: Enter your 4-digit security PIN',
      passwordReq: 'Min 12 chars, uppercase, lowercase, number, special',
      passwordRule: 'Requires: 12+ chars, A-Z, a-z, 0-9, special char',
      refresh: 'Refresh',
      votingNotEnabled: 'Voting is not yet enabled by admin',
      validAadhaar: 'Please enter valid 12-digit Aadhaar',
      aadhaarNotFound: 'Aadhaar not found',
      alreadyLoggedIn: 'Already logged in',
      otpVerified: 'OTP verified',
      otpSentMobile: 'OTP sent to mobile',
      verificationFailed: 'Verification failed',
      alreadyVoted: 'Already voted',
      verificationSuccess: 'Verification successful',
      selectCandidateMsg: 'Please select a candidate',
      voteSubmitted: 'Vote submitted successfully!',
      selected: 'Selected',
      readPage: 'Read Page',
      stop: 'Stop',
      helpAssistant: 'Help Assistant',
      votingAssistant: '🤖 Voting Assistant',
      askAnything: 'Ask me anything in any language',
      typeQuestion: 'Type your question here...',
      send: 'Send',
      howToVote: '📝 How to vote?',
      loginHelp: '🔐 Login',
      video: '📹 Video',
      help: '♿ Help',
      issues: '🔧 Issues',
      stepByStep: '📋 Step-by-Step Guide:',
      playVideo: '▶️ Play Video',
      readSteps: '🔊 Read Steps',
      watchTutorial: '▶ Watch Video Tutorial'
    },
    ta: {
      title: 'ஏபிள்வோட்',
      subtitle: 'மாற்றுத்திறனாளிகளுக்கான ஆன்லைன் வாக்களிப்பு அமைப்பு',
      about: 'ஏபிள்வோட் பற்றி',
      aboutText: 'ஏபிள்வோட் என்பது மாற்றுத்திறனாளி குடிமக்களுக்காக வடிவமைக்கப்பட்ட அணுகக்கூடிய ஆன்லைன் வாக்களிப்பு தளமாகும்.',
      login: 'வாக்காளர் உள்நுழைவு',
      adminLogin: 'நிர்வாகி உள்நுழைவு',
      vote: 'வாக்களிக்கவும்',
      submit: 'வாக்கை சமர்ப்பிக்கவும்',
      confirm: 'உறுதிப்படுத்து',
      logout: 'வெளியேறு',
      results: 'முடிவுகளைப் பார்க்கவும்',
      aadhaar: 'ஆதார் எண்',
      voteId: 'வாக்காளர் அடையாள எண்',
      phone: 'தொலைபேசி எண்',
      disabledCert: 'மாற்றுத்திறன் சான்றிதழ்',
      otp: 'ஒருமுறை கடவுச்சொல்',
      email: 'மின்னஞ்சல்',
      password: 'கடவுச்சொல்',
      captcha: 'கேப்ட்சாவை உள்ளிடவும்',
      features: 'முக்கிய அம்சங்கள்',
      secure: 'பாதுகாப்பான',
      accessible: 'அணுகக்கூடிய',
      verified: 'சரிபார்க்கப்பட்ட',
      selectCandidate: 'வேட்பாளரைத் தேர்ந்தெடுக்கவும்',
      confirmVote: 'உங்கள் வாக்கை உறுதிப்படுத்தவும்',
      voteSuccess: 'வாக்கு வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது',
      receiptCode: 'ரசீது குறியீடு',
      backHome: 'முகப்புக்கு திரும்பு',
      sendOTP: 'OTP அனுப்பு',
      verifyOTP: 'OTP சரிபார்க்கவும்',
      verification: 'சரிபார்ப்பு',
      candidate: 'வேட்பாளர்',
      party: 'கட்சி',
      exit: 'வெளியேறு',
      dashboard: 'நிர்வாகி பலகை',
      session: 'அமர்வு 5 நிமிடங்களில் காலாவதியாகும்',
      totalVoters: 'மொத்த வாக்காளர்கள்',
      votesCast: 'பதிவான வாக்குகள்',
      turnout: 'வாக்குப்பதிவு',
      votingStatus: 'வாக்களிப்பு நிலை',
      active: 'செயலில்',
      notStarted: 'தொடங்கவில்லை',
      timeRemaining: 'மீதமுள்ள நேரம்',
      enableVoting: 'வாக்களிப்பை இயக்கு (24 மணி)',
      securityLogs: 'பாதுகாப்பு பதிவுகள் (சமீபத்திய 5)',
      loginHistory: 'உள்நுழைவு வரலாறு',
      alreadyViewed: 'ஏற்கனவே பார்த்துவிட்டது',
      resultsOnce: '⚠️ பாதுகாப்புக்காக முடிவுகளை ஒருமுறை மட்டுமே பார்க்க முடியும்',
      votingResults: 'வாக்களிப்பு முடிவுகள்',
      votes: 'வாக்குகள்',
      backDashboard: 'பலகைக்கு திரும்பு',
      step: 'படி',
      continue: 'தொடரவும்',
      verifyPIN: 'PIN சரிபார்த்து உள்நுழைக',
      back: '← பின்செல்',
      mfAuth: 'பல-காரணி அங்கீகாரம்',
      enterOTP: '6-இலக்க OTP உள்ளிடவும்',
      otpSent: 'உங்கள் பதிவு செய்யப்பட்ட மின்னஞ்சல் மற்றும் தொலைபேசி எண்ணுக்கு OTP அனுப்பப்பட்டுள்ளது',
      validFor: '5 நிமிடங்களுக்கு செல்லுபடியாகும்',
      securityPIN: 'பாதுகாப்பு PIN',
      finalStep: 'இறுதி படி: உங்கள் 4-இலக்க பாதுகாப்பு PIN ஐ உள்ளிடவும்',
      passwordReq: 'குறைந்தது 12 எழுத்துகள், பெரிய எழுத்து, சிறிய எழுத்து, எண், சிறப்பு எழுத்து',
      passwordRule: 'தேவை: 12+ எழுத்துகள், A-Z, a-z, 0-9, சிறப்பு எழுத்து',
      refresh: 'புதுப்பிக்கவும்',
      votingNotEnabled: 'நிர்வாகியால் வாக்களிப்பு இன்னும் இயக்கப்படவில்லை',
      validAadhaar: 'சரியான 12-இலக்க ஆதார் எண்ணை உள்ளிடவும்',
      aadhaarNotFound: 'ஆதார் எண் கிடைக்கவில்லை',
      alreadyLoggedIn: 'ஏற்கனவே உள்நுழைந்துள்ளது',
      otpVerified: 'OTP சரிபார்க்கப்பட்டது',
      otpSentMobile: 'மொபைலுக்கு OTP அனுப்பப்பட்டது',
      verificationFailed: 'சரிபார்ப்பு தோல்வியடைந்தது',
      alreadyVoted: 'ஏற்கனவே வாக்களித்துவிட்டது',
      verificationSuccess: 'சரிபார்ப்பு வெற்றிகரமாக முடிந்தது',
      selectCandidateMsg: 'தயவுசெய்து வேட்பாளரைத் தேர்ந்தெடுக்கவும்',
      voteSubmitted: 'வாக்கு வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது!',
      selected: 'தேர்ந்தெடுக்கப்பட்டது',
      readPage: 'பக்கத்தை படிக்கவும்',
      stop: 'நிறுத்து',
      helpAssistant: 'உதவி உதவியாளர்',
      votingAssistant: '🤖 வாக்களிப்பு உதவியாளர்',
      askAnything: 'எந்த மொழியிலும் எதையும் கேளுங்கள்',
      typeQuestion: 'உங்கள் கேள்வியை இங்கே தட்டச்சு செய்யவும்...',
      send: 'அனுப்பு',
      howToVote: '📝 எப்படி வாக்களிப்பது?',
      loginHelp: '🔐 உள்நுழைவு',
      video: '📹 வீடியோ',
      help: '♿ உதவி',
      issues: '🔧 சிக்கல்கள்',
      stepByStep: '📋 படிப்படியான வழிகாட்டி:',
      playVideo: '▶️ வீடியோவை இயக்கு',
      readSteps: '🔊 படிகளை படிக்கவும்',
      watchTutorial: '▶ வீடியோ பயிற்சியைப் பார்க்கவும்'
    }
  };

  const t = translations[language];

  // Video tutorials database
  const videoTutorials = {
    fullProcess: {
      title: 'Complete Voting Process',
      description: 'Watch the full step-by-step voting process',
      steps: [
        '1. Click "Voter Login" from home page',
        '2. Enter your 12-digit Aadhaar number',
        '3. Click "Send OTP" button',
        '4. Enter the 6-digit OTP received on your phone',
        '5. Click "Verify OTP"',
        '6. Fill in Vote ID, Phone Number, and Disabled Certificate',
        '7. Click "Confirm" to proceed',
        '8. Browse and select your preferred candidate',
        '9. Review your selection and click "Submit Vote"',
        '10. Save your receipt code for records'
      ]
    },
    login: {
      title: 'How to Login',
      description: 'Learn how to login with Aadhaar and OTP',
      steps: [
        '1. Click "Voter Login" button on home page',
        '2. Enter your 12-digit Aadhaar number (no spaces)',
        '3. Click "Send OTP" button',
        '4. Check your registered mobile for 6-digit OTP',
        '5. Enter the OTP in the box',
        '6. Click "Verify OTP" to proceed'
      ]
    },
    verification: {
      title: 'Identity Verification',
      description: 'How to verify your identity',
      steps: [
        '1. Enter your Vote ID (Example: VID001)',
        '2. Enter your 10-digit Phone Number',
        '3. Enter your Disabled Certificate Number',
        '4. Make sure all details match exactly',
        '5. Click "Confirm" button',
        '6. Wait for verification to complete'
      ]
    },
    voting: {
      title: 'Casting Your Vote',
      description: 'How to select and submit your vote',
      steps: [
        '1. Scroll through the list of candidates',
        '2. Click on your preferred candidate\'s card',
        '3. The card will highlight in green when selected',
        '4. Review candidate name and party',
        '5. Click "Submit Vote" button at the bottom',
        '6. Your vote is now recorded securely'
      ]
    },
    accessibility: {
      title: 'Accessibility Features',
      description: 'Using voice, contrast, and language features',
      steps: [
        '1. Top-right corner has accessibility buttons',
        '2. Globe icon: Switch between English and Tamil',
        '3. Eye icon: Toggle high contrast mode',
        '4. Speaker icon: Enable/disable voice guidance',
        '5. "Read Page": Reads all content on current page',
        '6. "Stop": Stops current voice reading',
        '7. Help button: Opens this assistant anytime'
      ]
    },
    troubleshooting: {
      title: 'Common Issues & Solutions',
      description: 'Fix common problems',
      steps: [
        'Problem: "Voting not enabled" - Wait for admin to enable voting',
        'Problem: "Already voted" - Each person can only vote once',
        'Problem: "Already logged in" - Cannot login multiple times',
        'Problem: "Invalid Aadhaar" - Check it\'s exactly 12 digits',
        'Problem: "OTP not received" - Wait 1-2 minutes, check signal',
        'Problem: "Verification failed" - Ensure all details are exact',
        'Problem: Voice not working - Check browser permissions',
        'Problem: Page not reading - Click "Read Page" button'
      ]
    }
  };

  const generateCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptcha(result);
  };

  const speak = useCallback((text, force = false) => {
    if ((voiceEnabled || force) && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'ta' ? 'ta-IN' : 'en-US';
      speechSynthesis.speak(utterance);
    }
  }, [language, voiceEnabled]);

  const stopSpeech = useCallback(() => {
    if ('speechSynthesis' in window) {
      try {
        speechSynthesis.cancel();
      } catch (e) {
        // ignore
      }
    }
  }, []);

   const readPageContent = useCallback(() => {
    setError('');
    if (!voiceEnabled) {
      setError(language === 'ta' ? 'முதலில் குரலை இயக்கவும்' : 'Enable voice first');
      speak(language === 'ta' ? 'முதலில் குரலை இயக்கவும்' : 'Please enable voice to read the page', true);
      return;
    }

    if (!('speechSynthesis' in window)) {
      setError('Speech synthesis not supported in this browser');
      return;
    }

    stopSpeech();
    
    // Wait for DOM to be fully updated and speech to stop
    setTimeout(() => {
      // Get the main content area
      const mainContent = document.querySelector('.container');
      if (!mainContent) {
        setError('No readable content found');
        return;
      }

      // Extract all visible text content
      let textContent = '';
      const walkTextNodes = (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent.trim();
          if (text.length > 0) {
            textContent += text + ' ';
          }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          // Skip hidden elements
          const style = window.getComputedStyle(node);
          if (style.display !== 'none' && style.visibility !== 'hidden') {
            for (let child of node.childNodes) {
              walkTextNodes(child);
            }
          }
        }
      };

      walkTextNodes(mainContent);

      if (!textContent || textContent.trim().length === 0) {
        setError('No readable content found on the page');
        return;
      }

      // Create utterance with proper language
      const utterance = new SpeechSynthesisUtterance(textContent.trim());
      utterance.lang = language === 'ta' ? 'ta-IN' : 'en-US';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      // Handle errors
      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event);
        setError('Voice reading failed');
      };

      speechSynthesis.speak(utterance);
    }, 200);
  }, [voiceEnabled, language, setError, speak, stopSpeech]);

  useEffect(() => {
    if (voiceEnabled) {
      const id = setTimeout(() => {
        readPageContent();
      }, 300);
      return () => clearTimeout(id);
    }
  }, [readPageContent, voiceEnabled]);

  const prevPageRef = useRef(null);
  useEffect(() => {
    if (!voiceEnabled) {
      prevPageRef.current = page;
      return;
    }

    if (prevPageRef.current === null) {
      prevPageRef.current = page;
      return;
    }

    if (prevPageRef.current !== page) {
      const id = setTimeout(() => {
        readPageContent();
      }, 100);
      prevPageRef.current = page;
      return () => clearTimeout(id);
    }
  }, [page, voiceEnabled, readPageContent]);

  const handleVoterLogin = () => {
    setError('');
    setSuccess('');
    
    if (!DB.admin.votingEnabled) {
      setError('Voting is not yet enabled by admin');
      speak('Voting is not yet enabled');
      return;
    }
    
    if (!/^\d{12}$/.test(voterData.aadhaar)) {
      setError('Please enter valid 12-digit Aadhaar');
      speak('Please enter valid Aadhaar number');
      return;
    }

    let voter = DB.voters.find(v => v.aadhaar === voterData.aadhaar);
    if (!voter) {
      // Allow any valid 12-digit Aadhaar by creating a new voter record
      voter = {
        aadhaar: voterData.aadhaar,
        voteId: '',
        phone: '',
        disabledCert: '',
        hasVoted: false,
        loginCount: 0,
        createdAt: new Date().toISOString()
      };
      DB.voters.push(voter);
      DB.logs.push({
        action: 'New Voter Created',
        aadhaar: voterData.aadhaar,
        timestamp: new Date().toISOString(),
        ip: '127.0.0.1',
        device: navigator.userAgent
      });
    }

    if (voter.loginCount > 0) {
      setError('Already logged in');
      speak('Already logged in');
      DB.logs.push({
        action: 'Duplicate Voter Login Attempt',
        aadhaar: voterData.aadhaar,
        timestamp: new Date().toISOString(),
        ip: '127.0.0.1'
      });
      return;
    }

    if (voterData.otp && voterData.otp.length === 6) {
      setPage('verification');
      speak('OTP verified');
    } else {
      setSuccess('OTP sent to mobile');
      speak('OTP sent');
      DB.logs.push({
        action: 'OTP Sent to Voter',
        aadhaar: voterData.aadhaar,
        timestamp: new Date().toISOString(),
        ip: '127.0.0.1'
      });
    }
  };

  const handleVerification = () => {
    setError('');

    // Validate phone (10 digits) and voteId (3 letters + 7 digits)
    const phoneOk = /^\d{10}$/.test(voterData.phone);
    const voteIdOk = /^[A-Z]{3}\d{7}$/.test(voterData.voteId.toUpperCase());

    if (!phoneOk) {
      setError('Phone number must be exactly 10 digits');
      speak('Phone number must be exactly ten digits');
      return;
    }
    if (!voteIdOk) {
      setError('Vote ID must be 3 letters followed by 7 digits (e.g., ABC1234567)');
      speak('Invalid vote ID format');
      return;
    }

    let voter = DB.voters.find(v => v.aadhaar === voterData.aadhaar);

    if (!voter) {
      // Should not happen if we created on login, but handle just in case
      voter = {
        aadhaar: voterData.aadhaar,
        voteId: '',
        phone: '',
        disabledCert: '',
        hasVoted: false,
        loginCount: 0,
        createdAt: new Date().toISOString()
      };
      DB.voters.push(voter);
      DB.logs.push({
        action: 'New Voter Created (late)',
        aadhaar: voterData.aadhaar,
        timestamp: new Date().toISOString(),
        ip: '127.0.0.1',
        device: navigator.userAgent
      });
    }

    if (voter.hasVoted) {
      setError('Already voted');
      speak('Already voted');
      return;
    }

    // Uniqueness checks across DB for phone and voteId (must not be used by another Aadhaar)
    const conflict = DB.voters.find(v => (
      (v.voteId && v.voteId.toUpperCase() === voterData.voteId.toUpperCase()) ||
      (v.phone && v.phone === voterData.phone)
    ) && v.aadhaar !== voterData.aadhaar);

    if (conflict) {
      const reason = (conflict.voteId && conflict.voteId.toUpperCase() === voterData.voteId.toUpperCase())
        ? 'Vote ID already used'
        : 'Phone number already used';
      setError(reason);
      speak(reason);
      DB.logs.push({
        action: 'Voter Verification Failed',
        aadhaar: voterData.aadhaar,
        timestamp: new Date().toISOString(),
        ip: '127.0.0.1',
        reason
      });
      return;
    }

    // If voter has no details yet, capture them now; else require exact match
    if (!voter.voteId && !voter.phone && !voter.disabledCert) {
      voter.voteId = voterData.voteId.toUpperCase();
      voter.phone = voterData.phone;
      voter.disabledCert = voterData.disabledCert;
    } else {
      if (
        voter.voteId.toUpperCase() !== voterData.voteId.toUpperCase() ||
        voter.phone !== voterData.phone ||
        voter.disabledCert !== voterData.disabledCert
      ) {
        setError('Verification failed');
        speak('Verification failed');
        DB.logs.push({
          action: 'Voter Verification Failed',
          aadhaar: voterData.aadhaar,
          timestamp: new Date().toISOString(),
          ip: '127.0.0.1',
          reason: 'Details mismatch'
        });
        return;
      }
    }

    voter.loginCount++;
    setCurrentVoter(voter);
    setPage('voting');
    speak('Verification successful');
    DB.logs.push({
      action: 'Voter Verified',
      aadhaar: voterData.aadhaar,
      timestamp: new Date().toISOString(),
      ip: '127.0.0.1'
    });
  };

  const handleVote = () => {
    setError('');
    
    if (!selectedCandidate) {
      setError('Please select a candidate');
      speak('Please select a candidate');
      return;
    }

    const receipt = 'RCP' + Date.now().toString(36).toUpperCase();
    DB.votes.push({
      voterId: currentVoter.voteId,
      candidateId: selectedCandidate.id,
      timestamp: new Date().toISOString(),
      receipt: receipt,
      encrypted: true
    });

    const candidate = DB.candidates.find(c => c.id === selectedCandidate.id);
    candidate.votes++;
    currentVoter.hasVoted = true;

    setVoteReceipt(receipt);
    setSuccess('Vote submitted successfully!');
    speak('Vote submitted successfully');
    
    setTimeout(() => {
      setPage('success');
    }, 500);
  };

  const handleAdminLogin = () => {
    setError('');
    setSuccess('');

    if (DB.admin.lockedUntil && Date.now() < DB.admin.lockedUntil) {
      const remainingTime = Math.ceil((DB.admin.lockedUntil - Date.now()) / 60000);
      setError('Account locked for ' + remainingTime + ' minutes due to multiple failed attempts');
      speak('Account locked');
      return;
    }

    if (adminStep === 1) {
      if (captchaInput.toUpperCase() !== captcha) {
        setError('Invalid CAPTCHA');
        generateCaptcha();
        setCaptchaInput('');
        return;
      }

      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{12,}$/;
      if (!passwordRegex.test(adminData.password)) {
        setError('Password must be 12+ characters with uppercase, lowercase, number, and special character');
        return;
      }

      if (adminData.email !== DB.admin.email || adminData.password !== DB.admin.password) {
        DB.admin.loginAttempts++;
        
        DB.logs.push({
          action: 'Failed Admin Login',
          email: adminData.email,
          timestamp: new Date().toISOString(),
          ip: '127.0.0.1',
          device: navigator.userAgent
        });
        
        if (DB.admin.loginAttempts >= 5) {
          DB.admin.lockedUntil = Date.now() + 30 * 60000;
          setError('Account locked for 30 minutes due to 5 failed attempts');
          speak('Account locked');
          return;
        }
        
        setError('Invalid credentials. ' + (5 - DB.admin.loginAttempts) + ' attempts remaining');
        generateCaptcha();
        setCaptchaInput('');
        return;
      }

      setAdminStep(2);
      setSuccess('Step 1 verified. OTP sent to registered email and phone');
      speak('OTP sent for two-factor authentication');
      generateCaptcha();
      setCaptchaInput('');
      return;
    }

    if (adminStep === 2) {
      if (!adminData.otp || adminData.otp.length !== 6) {
        setError('Please enter 6-digit OTP');
        return;
      }

      setAdminStep(3);
      setSuccess('OTP verified. Enter security PIN for final verification');
      speak('Enter security PIN');
      return;
    }

    if (adminStep === 3) {
      if (!adminData.securityPin || adminData.securityPin.length !== 4) {
        setError('Please enter 4-digit security PIN');
        return;
      }

      if (adminData.securityPin !== DB.admin.securityPin) {
        DB.admin.loginAttempts++;
        setError('Invalid security PIN');
        
        if (DB.admin.loginAttempts >= 5) {
          DB.admin.lockedUntil = Date.now() + 30 * 60000;
          setError('Account locked for 30 minutes');
          speak('Account locked');
        }
        return;
      }

      DB.logs.push({
        action: 'Successful Admin Login',
        timestamp: new Date().toISOString(),
        ip: '127.0.0.1',
        device: navigator.userAgent,
        browser: navigator.userAgent.match(/(Chrome|Firefox|Safari|Edge)/)?.[0] || 'Unknown'
      });

      DB.admin.loginAttempts = 0;
      DB.admin.lockedUntil = null;
      DB.admin.lastActivity = Date.now();
      DB.admin.loginHistory.push({
        timestamp: new Date().toISOString(),
        ip: '127.0.0.1'
      });

      setAdminAuthenticated(true);
      setLastActivity(Date.now());
      setPage('dashboard');
      speak('Admin login successful');
      
      const timeout = setTimeout(() => {
        handleAdminLogout('Session expired due to inactivity');
      }, 5 * 60000);
      setSessionTimeout(timeout);
    }
  };

  const handleAdminLogout = useCallback((message) => {
    if (sessionTimeout) {
      clearTimeout(sessionTimeout);
      setSessionTimeout(null);
    }

    DB.logs.push({
      action: 'Admin Logout',
      timestamp: new Date().toISOString(),
      reason: message || 'Manual logout'
    });

    setPage('about');
    setAdminAuthenticated(false);
    setAdminStep(1);
    setAdminData({email: '', password: '', otp: '', securityPin: ''});

    if (message) {
      setError(message);
      speak(message);
    }
  }, [sessionTimeout, speak]);

  useEffect(() => {
    if (adminAuthenticated) {
      const checkActivity = setInterval(() => {
        if (Date.now() - lastActivity > 5 * 60000) {
          handleAdminLogout('Session expired due to inactivity');
        }
      }, 10000);

      return () => clearInterval(checkActivity);
    }
  }, [adminAuthenticated, lastActivity, handleAdminLogout]);

  useEffect(() => {
    const updateActivity = () => {
      if (adminAuthenticated) {
        setLastActivity(Date.now());
      }
    };

    window.addEventListener('click', updateActivity);
    window.addEventListener('keypress', updateActivity);

    return () => {
      window.removeEventListener('click', updateActivity);
      window.removeEventListener('keypress', updateActivity);
    };
  }, [adminAuthenticated]);

  const viewResults = () => {
    if (DB.admin.hasViewedResults) {
      setError('Results already viewed');
      speak('Results already viewed');
      return;
    }

    DB.admin.hasViewedResults = true;
    DB.logs.push({
      action: 'Results Viewed',
      timestamp: new Date().toISOString()
    });

    setPage('results');
    speak('Displaying results');
  };

  useEffect(() => {
    if (DB.admin.votingEnabled && DB.admin.votingStartTime) {
      const timer = setInterval(() => {
        const now = Date.now();
        const endTime = DB.admin.votingStartTime + DB.admin.votingDuration;
        const remaining = endTime - now;
        
        if (remaining <= 0) {
          DB.admin.votingEnabled = false;
          DB.admin.votingStartTime = null;
          setCountdownTime(null);
          clearInterval(timer);
        } else {
          setCountdownTime(remaining);
        }
      }, 1000);
      
      return () => clearInterval(timer);
    }
  }, []);

  const formatCountdown = (ms) => {
    if (!ms) return '';
    const hours = Math.floor(ms / (60 * 60 * 1000));
    const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
    const seconds = Math.floor((ms % (60 * 1000)) / 1000);
    return `${hours}h ${minutes}m ${seconds}s`;
  };

  // Enhanced multilingual chatbot
  const addBotMessage = useCallback((text, videoKey = null) => {
    setChatMessages((m) => [...m, { from: 'bot', text, video: videoKey }]);
    speak(text);
  }, [speak]);

  const getBotResponse = (msg) => {
    const q = msg.toLowerCase();
    
    const keywords = {
      vote: ['vote', 'voting', 'வாக்க', 'வாக்களி', 'மத', 'ووٹ'],
      how: ['how', 'எப்படி', 'எவ்வாறு', 'طریقہ', 'कैसे'],
      start: ['start', 'begin', 'தொடங்க', 'ஆரம்ப', 'शुरू'],
      login: ['login', 'signin', 'உள்நுழை', 'लॉगिन'],
      aadhaar: ['aadhaar', 'aadhar', 'ஆதார்', 'आधार'],
      otp: ['otp', 'code', 'password', 'கடவு', 'पासवर्ड'],
      verify: ['verify', 'verification', 'சரிபார்', 'प्रमाणित'],
      details: ['detail', 'information', 'info', 'விவர', 'जानकारी'],
      select: ['select', 'choose', 'pick', 'தேர்ந்த', 'தேர்வு', 'चुनें'],
      candidate: ['candidate', 'party', 'வேட்பாளர்', 'கட்சி', 'उम्मीदवार'],
      submit: ['submit', 'confirm', 'send', 'சமர்ப்பி', 'உறுதி', 'भेजें'],
      receipt: ['receipt', 'code', 'proof', 'ரசீது', 'रसीद'],
      voice: ['voice', 'speak', 'read', 'audio', 'sound', 'குரல்', 'आवाज'],
      language: ['language', 'tamil', 'english', 'மொழி', 'भाषा'],
      contrast: ['contrast', 'color', 'bright', 'நிறம்', 'रंग'],
      help: ['help', 'assist', 'guide', 'உதவி', 'सहायता'],
      video: ['video', 'watch', 'show', 'demo', 'வீடியோ', 'காட்டு', 'वीडियो'],
      step: ['step', 'instruction', 'படி', 'चरण'],
      problem: ['problem', 'issue', 'error', 'not work', 'பிரச்சன', 'தவறு', 'समस्या'],
      cant: ['cant', 'cannot', 'unable', 'முடியவில்லை', 'नहीं कर सकता'],
      status: ['status', 'check', 'when', 'நிலை', 'எப்போது', 'स्थिति'],
      enabled: ['enable', 'active', 'open', 'செயல்', 'सक्षम']
    };
    
    const matchKeywords = (text, keywordList) => {
      return keywordList.some(keyword => text.includes(keyword));
    };

    if (matchKeywords(q, keywords.video) || q.includes('show') || q.includes('demo') || q.includes('காட்டு')) {
      if (matchKeywords(q, keywords.login) || matchKeywords(q, keywords.aadhaar)) {
        return { text: '📹 Here\'s a video tutorial on how to login with Aadhaar and OTP. Let me show you the detailed steps:', video: 'login' };
      }
      if (matchKeywords(q, keywords.verify)) {
        return { text: '📹 Watch this tutorial on identity verification. I\'ll break it down for you:', video: 'verification' };
      }
      if (matchKeywords(q, keywords.select) || matchKeywords(q, keywords.candidate)) {
        return { text: '📹 Here\'s how to select and vote for a candidate:', video: 'voting' };
      }
      if (matchKeywords(q, keywords.voice) || matchKeywords(q, keywords.language) || matchKeywords(q, keywords.contrast)) {
        return { text: '📹 Let me show you all the accessibility features:', video: 'accessibility' };
      }
      return { text: '📹 Here\'s the complete voting process from start to finish:', video: 'fullProcess' };
    }

    if ((matchKeywords(q, keywords.how) && matchKeywords(q, keywords.vote)) || 
        matchKeywords(q, keywords.start) || 
        q.includes('full') || 
        q.includes('complete') ||
        q.includes('முழு')) {
      return { 
        text: '🗳️ **Complete Voting Process:**\n\n' +
              '**Step 1: Login**\n' +
              '• Go to "Voter Login"\n' +
              '• Enter 12-digit Aadhaar\n' +
              '• Click "Send OTP"\n' +
              '• Enter 6-digit OTP\n\n' +
              '**Step 2: Verify**\n' +
              '• Fill Vote ID\n' +
              '• Fill Phone Number\n' +
              '• Fill Disabled Certificate\n' +
              '• Click "Confirm"\n\n' +
              '**Step 3: Vote**\n' +
              '• Select your candidate\n' +
              '• Review your choice\n' +
              '• Click "Submit Vote"\n' +
              '• Save receipt code\n\n' +
              '💡 Type "show video" to watch the full demo!',
        video: 'fullProcess'
      };
    }

    if (matchKeywords(q, keywords.login) || matchKeywords(q, keywords.aadhaar)) {
      return {
        text: '🔐 **Login Process:**\n\n' +
              '1️⃣ Click "Voter Login" button\n' +
              '2️⃣ Enter your 12-digit Aadhaar (no spaces)\n' +
              '   Example: 123456789012\n' +
              '3️⃣ Click "Send OTP"\n' +
              '4️⃣ Wait for SMS with 6-digit code\n' +
              '5️⃣ Enter OTP and click "Verify"\n\n' +
              '⚠️ Make sure voting is enabled by admin first!\n\n' +
              'Type "show login video" for visual guide.',
        video: 'login'
      };
    }

    if (matchKeywords(q, keywords.otp) || q.includes('not receive') || q.includes('கிடைக்கவில்லை')) {
      return {
        text: '📱 **OTP Help:**\n\n' +
              '✓ Wait 1-2 minutes for SMS\n' +
              '✓ Check phone signal strength\n' +
              '✓ OTP is 6 digits\n' +
              '✓ Valid for 5 minutes\n' +
              '✓ Check spam/blocked messages\n\n' +
              '💡 If still not received:\n' +
              '• Refresh the page\n' +
              '• Try again from login page\n' +
              '• Contact admin if issue persists'
      };
    }

    if (matchKeywords(q, keywords.verify) || matchKeywords(q, keywords.details)) {
      return {
        text: '✅ **Verification Step:**\n\n' +
              'You need 3 details:\n\n' +
              '1️⃣ **Vote ID** (Example: VID001)\n' +
              '   • Your unique voter ID\n' +
              '   • Check your voter card\n\n' +
              '2️⃣ **Phone Number** (10 digits)\n' +
              '   • Must match registered number\n' +
              '   • Example: 9876543210\n\n' +
              '3️⃣ **Disabled Certificate**\n' +
              '   • Your certificate number\n' +
              '   • Example: DC12345\n\n' +
              '⚠️ All details must match exactly!\n\n' +
              'Type "show verification video" for demo.',
        video: 'verification'
      };
    }

    if (matchKeywords(q, keywords.select) || matchKeywords(q, keywords.candidate)) {
      return {
        text: '🗳️ **How to Vote:**\n\n' +
              '1️⃣ **Browse Candidates**\n' +
              '   • Scroll through the list\n' +
              '   • See name and party\n\n' +
              '2️⃣ **Select Your Choice**\n' +
              '   • Click on candidate card\n' +
              '   • Card turns green when selected\n\n' +
              '3️⃣ **Review**\n' +
              '   • Check name and party\n' +
              '   • Blue box shows your selection\n\n' +
              '4️⃣ **Submit**\n' +
              '   • Click "Submit Vote"\n' +
              '   • Get receipt code\n\n' +
              '⚠️ You can only vote ONCE!\n\n' +
              'Type "show voting video" to watch.',
        video: 'voting'
      };
    }

    if (matchKeywords(q, keywords.receipt) || q.includes('proof') || q.includes('confirm')) {
      return {
        text: '🧾 **About Receipt:**\n\n' +
              '✓ You get a unique receipt code\n' +
              '✓ Format: RCP + numbers/letters\n' +
              '✓ Example: RCPLK9X7T2\n\n' +
              '**What to do:**\n' +
              '• Write it down\n' +
              '• Take a screenshot\n' +
              '• Keep it safe\n\n' +
              '**Purpose:**\n' +
              '• Proof you voted\n' +
              '• For your records only\n' +
              '• Cannot be used to vote again\n\n' +
              '⚠️ Your vote is secret and encrypted!'
      };
    }

    if (matchKeywords(q, keywords.voice) || matchKeywords(q, keywords.language) || matchKeywords(q, keywords.contrast)) {
      return {
        text: '♿ **Accessibility Features:**\n\n' +
              '🌐 **Language:**\n' +
              '   • Click globe icon\n' +
              '   • Switch English ↔ Tamil\n\n' +
              '👁️ **High Contrast:**\n' +
              '   • Click eye icon\n' +
              '   • Yellow on black\n' +
              '   • Easier to read\n\n' +
              '🔊 **Voice Guide:**\n' +
              '   • Speaker icon: On/Off\n' +
              '   • "Read Page": Reads everything\n' +
              '   • "Stop": Stops reading\n\n' +
              '💬 **This Chat:**\n' +
              '   • Ask anything in any language\n' +
              '   • I respond in your language\n\n' +
              'Type "show accessibility video" for full guide.',
        video: 'accessibility'
      };
    }

    if (matchKeywords(q, keywords.problem) || matchKeywords(q, keywords.cant) || q.includes('error') || q.includes('fail')) {
      return {
        text: '🔧 **Common Problems & Solutions:**\n\n' +
              '❌ "Voting not enabled"\n' +
              '   → Wait for admin to start voting\n\n' +
              '❌ "Already voted"\n' +
              '   → Can only vote once per person\n\n' +
              '❌ "Already logged in"\n' +
              '   → Cannot login multiple times\n\n' +
              '❌ "Invalid Aadhaar"\n' +
              '   → Must be exactly 12 digits\n\n' +
              '❌ "Verification failed"\n' +
              '   → Check all details match exactly\n\n' +
              '❌ "Voice not working"\n' +
              '   → Enable browser microphone\n' +
              '   → Click speaker icon\n\n' +
              'Type "more help" for additional solutions.',
        video: 'troubleshooting'
      };
    }

    if (matchKeywords(q, keywords.status) || matchKeywords(q, keywords.enabled) || q.includes('when')) {
      return {
        text: '📊 **Check Voting Status:**\n\n' +
              '✓ Look at top of page\n' +
              '✓ Admin must enable voting first\n' +
              '✓ Voting lasts 24 hours once enabled\n' +
              '✓ Timer shows time remaining\n\n' +
              '**To Vote:**\n' +
              '1. Wait for "Voting Enabled" message\n' +
              '2. Start your voting process\n' +
              '3. Complete before timer ends\n\n' +
              'Ask me "how to vote" when ready!'
      };
    }

    return {
      text: '👋 I\'m here to help! I can explain:\n\n' +
            '• "How do I vote?" - Full process\n' +
            '• "Login help" - Aadhaar & OTP\n' +
            '• "Verification" - Identity check\n' +
            '• "Select candidate" - How to vote\n' +
            '• "Accessibility" - Voice & language\n' +
            '• "Show video" - Watch demos\n' +
            '• "Problems" - Troubleshooting\n\n' +
            '💡 Ask in English, Tamil, or any language!\n' +
            '📹 Type "show video" for visual guides!\n\n' +
            'What would you like to know?'
    };
  };

  const handleUserMessage = (text) => {
    if (!text || !text.trim()) return;
    const userMsg = text.trim();
    setChatMessages((m) => [...m, { from: 'user', text: userMsg }]);
    setChatInput('');
    
    setChatMessages((m) => [...m, { from: 'bot', text: '...', video: null }]);
    
    setTimeout(() => {
      setChatMessages((m) => m.filter(msg => msg.text !== '...'));
      
      const response = getBotResponse(userMsg);
      if (typeof response === 'string') {
        addBotMessage(response);
      } else {
        addBotMessage(response.text, response.video);
      }
    }, 500);
  };

  const openVideoTutorial = (videoKey) => {
    setCurrentVideo(videoTutorials[videoKey]);
    setShowVideoModal(true);
    speak('Opening video tutorial');
  };

  const containerClass = 'min-h-screen ' + (highContrast ? 'bg-black text-yellow-300' : 'bg-gradient-to-br from-blue-50 to-indigo-100');
  const cardClass = (highContrast ? 'bg-gray-900 border-yellow-300 border-4' : 'bg-white') + ' rounded-2xl shadow-2xl p-8';
  const buttonClass = (highContrast ? 'bg-yellow-400 text-black hover:bg-yellow-500' : 'bg-indigo-600 text-white hover:bg-indigo-700') + ' px-8 py-4 rounded-xl font-semibold text-lg transition-all focus:outline-none focus:ring-4 focus:ring-indigo-300';
  const inputClass = 'w-full px-4 py-3 ' + (highContrast ? 'bg-gray-800 text-yellow-300 border-yellow-300' : 'bg-gray-50 border-gray-300') + ' border-2 rounded-lg text-lg focus:outline-none focus:ring-4 focus:ring-indigo-200';

  return (
    <div className={containerClass}>
      <div className="fixed top-4 right-4 z-50 flex gap-2">
        <button
          onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
          className={buttonClass + ' px-4 py-2 text-sm'}
        >
          <Globe className="inline w-5 h-5" /> {language === 'en' ? 'தமிழ்' : 'EN'}
        </button>
        <button
          onClick={() => setHighContrast(!highContrast)}
          className={buttonClass + ' px-4 py-2 text-sm'}
        >
          <Eye className="inline w-5 h-5" />
        </button>
        <button
          onClick={() => {
            const newVoice = !voiceEnabled;
            setVoiceEnabled(newVoice);
            if (!newVoice) stopSpeech();
            speak(newVoice ? 'Voice on' : 'Voice off', true);
          }}
          className={buttonClass + ' px-4 py-2 text-sm'}
        >
          <Volume2 className="inline w-5 h-5" />
        </button>

        <button
          onClick={readPageContent}
          className={buttonClass + ' px-4 py-2 text-sm'}
          title="Read the visible page content"
        >
          Read Page
        </button>

        <button
          onClick={() => stopSpeech()}
          className={buttonClass + ' px-4 py-2 text-sm'}
          title="Stop reading"
        >
          Stop
        </button>
      </div>

      <div className="container mx-auto px-4 py-12">
        {page === 'about' && (
          <div className="max-w-4xl mx-auto">
            <div className={cardClass}>
              <div className="text-center mb-12">
                <h1 className="text-5xl font-bold mb-4">{t.title}</h1>
                <p className="text-2xl text-gray-600">{t.subtitle}</p>
              </div>

              <div className="mb-12">
                <h2 className="text-3xl font-bold mb-6">{t.about}</h2>
                <p className="text-xl leading-relaxed mb-8">{t.aboutText}</p>

                <h3 className="text-2xl font-bold mb-6">{t.features}</h3>
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                  <div className="text-center p-6 bg-indigo-50 rounded-xl">
                    <Lock className="w-16 h-16 mx-auto mb-4 text-indigo-600" />
                    <h4 className="font-bold text-lg">{t.secure}</h4>
                  </div>
                  <div className="text-center p-6 bg-purple-50 rounded-xl">
                    <User className="w-16 h-16 mx-auto mb-4 text-purple-600" />
                    <h4 className="font-bold text-lg">{t.accessible}</h4>
                  </div>
                  <div className="text-center p-6 bg-green-50 rounded-xl">
                    <Check className="w-16 h-16 mx-auto mb-4 text-green-600" />
                    <h4 className="font-bold text-lg">{t.verified}</h4>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button onClick={() => setPage('login')} className={buttonClass}>
                  {t.login}
                </button>
                <button onClick={() => setPage('adminLogin')} className={buttonClass + ' bg-gray-700'}>
                  {t.adminLogin}
                </button>
              </div>
            </div>
          </div>
        )}

        {page === 'login' && (
          <div className="max-w-md mx-auto">
            <div className={cardClass}>
              <h2 className="text-3xl font-bold mb-8 text-center">{t.login}</h2>
              
              {error && (
                <div className="bg-red-50 border-2 border-red-500 text-red-700 px-4 py-3 rounded-lg mb-4">
                  <AlertCircle className="inline w-5 h-5 mr-2" />
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-green-50 border-2 border-green-500 text-green-700 px-4 py-3 rounded-lg mb-4">
                  <Check className="inline w-5 h-5 mr-2" />
                  {success}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">{t.aadhaar}</label>
                  <input
                    type="text"
                    maxLength="12"
                    className={inputClass}
                    value={voterData.aadhaar}
                    onChange={(e) => setVoterData({...voterData, aadhaar: e.target.value.replace(/\D/g, '').slice(0,12)})}
                    placeholder="123456789012"
                  />
                </div>

                {success && (
                  <div>
                    <label className="block text-sm font-semibold mb-2">{t.otp}</label>
                    <input
                      type="text"
                      maxLength="6"
                      className={inputClass}
                      value={voterData.otp}
                      onChange={(e) => setVoterData({...voterData, otp: e.target.value})}
                      placeholder="6-digit OTP"
                    />
                  </div>
                )}

                <button onClick={handleVoterLogin} className={buttonClass + ' w-full'}>
                  {success ? 'Verify OTP' : 'Send OTP'}
                </button>

                <button onClick={() => setPage('about')} className="w-full text-center text-indigo-600">
                  Back to Home
                </button>
              </div>
            </div>
          </div>
        )}

        {page === 'verification' && (
          <div className="max-w-md mx-auto">
            <div className={cardClass}>
              <h2 className="text-3xl font-bold mb-8 text-center">Verification</h2>
              
              {error && (
                <div className="bg-red-50 border-2 border-red-500 text-red-700 px-4 py-3 rounded-lg mb-4">
                  <AlertCircle className="inline w-5 h-5 mr-2" />
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">{t.voteId}</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={voterData.voteId}
                    onChange={(e) => setVoterData({...voterData, voteId: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10)})}
                    placeholder="ABC1234567"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">{t.phone}</label>
                  <input
                    type="tel"
                    maxLength="10"
                    className={inputClass}
                    value={voterData.phone}
                    onChange={(e) => setVoterData({...voterData, phone: e.target.value.replace(/\D/g, '').slice(0,10)})}
                    placeholder="9876543210"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">{t.disabledCert}</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={voterData.disabledCert}
                    onChange={(e) => setVoterData({...voterData, disabledCert: e.target.value})}
                    placeholder="DC12345"
                  />
                </div>

                <button onClick={handleVerification} className={buttonClass + ' w-full'}>
                  {t.confirm}
                </button>
              </div>
            </div>
          </div>
        )}

        {page === 'voting' && (
          <div className="max-w-4xl mx-auto">
            <div className={cardClass}>
              <h2 className="text-3xl font-bold mb-8 text-center">{t.selectCandidate}</h2>
              
              {error && (
                <div className="bg-red-50 border-2 border-red-500 text-red-700 px-4 py-3 rounded-lg mb-4">
                  <AlertCircle className="inline w-5 h-5 mr-2" />
                  {error}
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4 mb-8 max-h-96 overflow-y-auto">
                {DB.candidates.map(candidate => (
                  <button
                    key={candidate.id}
                    onClick={() => {
                      setSelectedCandidate(candidate);
                      speak('Selected ' + candidate.name);
                    }}
                    className={'p-6 rounded-xl border-4 transition-all ' + (selectedCandidate?.id === candidate.id ? 'border-green-500 bg-green-50' : 'border-gray-200')}
                  >
                    <div className="text-xl font-bold">{candidate.name}</div>
                    <div className="text-gray-600">{candidate.party}</div>
                  </button>
                ))}
              </div>

              {selectedCandidate && (
                <div className="bg-blue-50 p-6 rounded-xl mb-6">
                  <h3 className="text-xl font-bold mb-2">{t.confirmVote}</h3>
                  <p className="text-lg">
                    Candidate: <strong>{selectedCandidate.name}</strong><br />
                    Party: <strong>{selectedCandidate.party}</strong>
                  </p>
                </div>
              )}

              <button
                onClick={handleVote}
                disabled={!selectedCandidate}
                className={buttonClass + ' w-full ' + (!selectedCandidate ? 'opacity-50' : '')}
              >
                {t.submit}
              </button>
            </div>
          </div>
        )}

        {page === 'success' && (
          <div className="max-w-md mx-auto">
            <div className={cardClass}>
              <div className="text-center">
                <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Check className="w-16 h-16 text-white" />
                </div>
                <h2 className="text-3xl font-bold mb-4 text-green-600">{t.voteSuccess}</h2>
                <p className="text-xl mb-6">{t.receiptCode}</p>
                <div className="bg-gray-100 p-6 rounded-xl mb-8">
                  <code className="text-2xl font-mono font-bold">{voteReceipt}</code>
                </div>
                <button onClick={() => {
                  setPage('about');
                  setCurrentVoter(null);
                  setSelectedCandidate(null);
                  setVoterData({aadhaar: '', otp: '', voteId: '', phone: '', disabledCert: ''});
                }} className={buttonClass}>
                  Exit
                </button>
              </div>
            </div>
          </div>
        )}

        {page === 'adminLogin' && (
          <div className="max-w-md mx-auto">
            <div className={cardClass}>
              <h2 className="text-3xl font-bold mb-8 text-center">{t.adminLogin}</h2>
              
              <div className="mb-6 bg-blue-50 p-4 rounded-lg">
                <p className="text-sm font-semibold text-blue-900">Multi-Factor Authentication</p>
                <p className="text-xs text-blue-700 mt-1">Step {adminStep} of 3</p>
                <div className="flex gap-2 mt-2">
                  <div className={'w-1/3 h-2 rounded ' + (adminStep >= 1 ? 'bg-blue-600' : 'bg-gray-300')}></div>
                  <div className={'w-1/3 h-2 rounded ' + (adminStep >= 2 ? 'bg-blue-600' : 'bg-gray-300')}></div>
                  <div className={'w-1/3 h-2 rounded ' + (adminStep >= 3 ? 'bg-blue-600' : 'bg-gray-300')}></div>
                </div>
              </div>
              
              {error && (
                <div className="bg-red-50 border-2 border-red-500 text-red-700 px-4 py-3 rounded-lg mb-4">
                  <AlertCircle className="inline w-5 h-5 mr-2" />
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-green-50 border-2 border-green-500 text-green-700 px-4 py-3 rounded-lg mb-4">
                  <Check className="inline w-5 h-5 mr-2" />
                  {success}
                </div>
              )}

              <div className="space-y-4">
                {adminStep === 1 && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold mb-2">{t.email}</label>
                      <input
                        type="email"
                        className={inputClass}
                        value={adminData.email}
                        onChange={(e) => setAdminData({...adminData, email: e.target.value})}
                        placeholder="GovtVote@gmail.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-2">{t.password}</label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          className={inputClass}
                          value={adminData.password}
                          onChange={(e) => setAdminData({...adminData, password: e.target.value})}
                          placeholder="Min 12 chars, uppercase, lowercase, number, special"
                        />
                        <button onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3">
                          {showPassword ? <EyeOff /> : <Eye />}
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Requires: 12+ chars, A-Z, a-z, 0-9, special char</p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-2">{t.captcha}</label>
                      <div className="bg-gray-200 p-4 rounded-lg mb-2 text-center relative">
                        <span className="text-2xl font-bold tracking-widest select-none" style={{textDecoration: 'line-through', textDecorationStyle: 'wavy'}}>{captcha}</span>
                        <button onClick={generateCaptcha} className="absolute right-2 top-2 text-sm text-blue-600 hover:text-blue-800">
                          Refresh
                        </button>
                      </div>
                      <input
                        type="text"
                        maxLength="6"
                        className={inputClass}
                        value={captchaInput}
                        onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                        placeholder="Enter CAPTCHA"
                      />
                    </div>
                  </>
                )}

                {adminStep === 2 && (
                  <>
                    <div className="bg-yellow-50 border-2 border-yellow-400 p-4 rounded-lg mb-4">
                      <p className="text-sm text-yellow-800">
                        <Lock className="inline w-4 h-4 mr-1" />
                        An OTP has been sent to your registered email and phone number
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Enter 6-Digit OTP</label>
                      <input
                        type="text"
                        maxLength="6"
                        className={inputClass + ' text-center text-2xl tracking-widest'}
                        value={adminData.otp}
                        onChange={(e) => setAdminData({...adminData, otp: e.target.value})}
                        placeholder="000000"
                        autoFocus
                      />
                      <p className="text-xs text-gray-500 mt-1">Valid for 5 minutes</p>
                    </div>
                  </>
                )}

                {adminStep === 3 && (
                  <>
                    <div className="bg-yellow-50 border-2 border-yellow-400 p-4 rounded-lg mb-4">
                      <p className="text-sm text-yellow-800">
                        <Lock className="inline w-4 h-4 mr-1" />
                        Final step: Enter your 4-digit security PIN
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Security PIN</label>
                      <input
                        type="password"
                        maxLength="4"
                        className={inputClass + ' text-center text-2xl tracking-widest'}
                        value={adminData.securityPin}
                        onChange={(e) => setAdminData({...adminData, securityPin: e.target.value})}
                        placeholder="••••"
                        autoFocus
                      />
                    </div>
                  </>
                )}

                <button onClick={handleAdminLogin} className={buttonClass + ' w-full'}>
                  {adminStep === 1 ? 'Continue' : adminStep === 2 ? 'Verify OTP' : 'Verify PIN & Login'}
                </button>

                {adminStep > 1 && (
                  <button 
                    onClick={() => {
                      setAdminStep(adminStep - 1);
                      setError('');
                      setSuccess('');
                    }} 
                    className="w-full text-center text-gray-600 hover:text-gray-800"
                  >
                    ← Back
                  </button>
                )}

                <button onClick={() => {
                  setPage('about');
                  setAdminStep(1);
                  setAdminData({email: '', password: '', otp: '', securityPin: ''});
                }} className="w-full text-center text-indigo-600">
                  Back to Home
                </button>
              </div>
            </div>
          </div>
        )}

        {page === 'dashboard' && (
          <div className="max-w-4xl mx-auto">
            <div className={cardClass}>
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold">Admin Dashboard</h2>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-gray-600">
                    <Lock className="inline w-4 h-4 mr-1" />
                    Session expires in 5 min
                  </div>
                  <button onClick={() => handleAdminLogout('Manual logout')} className={buttonClass + ' bg-red-600 px-4 py-2'}>
                    <LogOut className="inline w-5 h-5 mr-2" />
                    {t.logout}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border-2 border-red-500 text-red-700 px-4 py-3 rounded-lg mb-4">
                  {error}
                </div>
              )}

              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="bg-blue-50 p-6 rounded-xl">
                  <h3 className="text-xl font-bold mb-2">Total Voters</h3>
                  <p className="text-4xl font-bold text-blue-600">{DB.voters.length}</p>
                </div>
                <div className="bg-green-50 p-6 rounded-xl">
                  <h3 className="text-xl font-bold mb-2">Votes Cast</h3>
                  <p className="text-4xl font-bold text-green-600">{DB.votes.length}</p>
                </div>
                <div className="bg-purple-50 p-6 rounded-xl">
                  <h3 className="text-xl font-bold mb-2">Turnout</h3>
                  <p className="text-4xl font-bold text-purple-600">
                    {Math.round((DB.votes.length / DB.voters.length) * 100)}%
                  </p>
                </div>
              </div>

              <div className="bg-indigo-50 p-6 rounded-xl mb-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-bold mb-2">Voting Status</h3>
                    <p className="text-lg text-indigo-700">
                      {DB.admin.votingEnabled ? 'Active' : 'Not Started'}
                    </p>
                    {countdownTime && (
                      <p className="text-sm text-indigo-600 mt-2">
                        Time Remaining: {formatCountdown(countdownTime)}
                      </p>
                    )}
                  </div>
                  
                  {!DB.admin.votingEnabled && !DB.admin.votingStartTime && (
                    <button
                      onClick={() => {
                        DB.admin.votingEnabled = true;
                        DB.admin.votingStartTime = Date.now();
                        DB.logs.push({
                          action: 'Voting Enabled',
                          timestamp: new Date().toISOString(),
                          admin: DB.admin.email
                        });
                        speak('Voting enabled for 24 hours');
                      }}
                      className={buttonClass + ' bg-green-600 hover:bg-green-700'}
                    >
                      Enable Voting (24h)
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-xl mb-6">
                <h3 className="text-xl font-bold mb-4">Security Logs (Recent 5)</h3>
                <div className="space-y-2">
                  {DB.logs.slice(-5).reverse().map((log, index) => (
                    <div key={index} className="text-sm bg-white p-3 rounded border">
                      <span className="font-semibold">{log.action}</span>
                      <span className="text-gray-500 ml-2">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                      {log.ip && <span className="text-gray-500 ml-2">IP: {log.ip}</span>}
                    </div>
                  ))}
                </div>
              </div>

              {DB.admin.loginHistory.length > 0 && (
                <div className="bg-yellow-50 p-6 rounded-xl mb-6">
                  <h3 className="text-xl font-bold mb-4">Login History</h3>
                  <div className="space-y-2">
                    {DB.admin.loginHistory.slice(-3).reverse().map((login, index) => (
                      <div key={index} className="text-sm">
                        {new Date(login.timestamp).toLocaleString()} - IP: {login.ip}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button onClick={viewResults} className={buttonClass + ' w-full'} disabled={DB.admin.hasViewedResults}>
                <BarChart3 className="inline w-5 h-5 mr-2" />
                {t.results} {DB.admin.hasViewedResults ? '(Already Viewed)' : ''}
              </button>

              {DB.admin.hasViewedResults && (
                <p className="text-center text-red-600 mt-4 font-semibold">
                  ⚠️ Results can only be viewed once for security
                </p>
              )}
            </div>
          </div>
        )}

        {page === 'results' && (
          <div className="max-w-4xl mx-auto">
            <div className={cardClass}>
              <h2 className="text-3xl font-bold mb-8 text-center">Voting Results</h2>
              
              <div className="space-y-4">
                {DB.candidates.sort((a, b) => b.votes - a.votes).map((candidate, index) => (
                  <div key={candidate.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-4">
                      <span className="text-2xl font-bold text-gray-400">#{index + 1}</span>
                      <div>
                        <div className="font-bold text-lg">{candidate.name}</div>
                        <div className="text-gray-600">{candidate.party}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-indigo-600">{candidate.votes}</div>
                      <div className="text-sm text-gray-600">votes</div>
                    </div>
                  </div>
                ))}
              </div>

              <button onClick={() => {
                setPage('dashboard');
              }} className={buttonClass + ' w-full mt-8'}>
                Back to Dashboard
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Enhanced Chatbot widget */}
      <div className="fixed bottom-6 right-6 z-50">
        {chatOpen ? (
          <div className="w-96 max-h-[32rem] bg-white rounded-xl shadow-2xl flex flex-col overflow-hidden border-2 border-indigo-200">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-3 flex justify-between items-center">
              <div>
                <div className="font-bold text-lg">🤖 Voting Assistant</div>
                <div className="text-xs opacity-90">Ask me anything in any language</div>
              </div>
              <button onClick={() => setChatOpen(false)} className="text-xl hover:bg-white hover:bg-opacity-20 rounded-full w-8 h-8">✕</button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 bg-gray-50" style={{minHeight: '200px'}}>
              {chatMessages.map((m, i) => (
                <div key={i} className={'mb-3 ' + (m.from === 'bot' ? 'text-left' : 'text-right')}>
                  <div className={m.from === 'bot' 
                    ? 'bg-white inline-block p-3 rounded-lg shadow-sm border border-gray-200 max-w-[85%]' 
                    : 'bg-indigo-600 text-white inline-block p-3 rounded-lg shadow-sm max-w-[85%]'}>
                    <div style={{whiteSpace: 'pre-line'}} className="text-sm">{m.text}</div>
                    {m.video && (
                      <button 
                        onClick={() => openVideoTutorial(m.video)}
                        className="mt-2 bg-red-500 text-white px-3 py-1 rounded-full text-xs hover:bg-red-600 flex items-center gap-1"
                      >
                        ▶ Watch Video Tutorial
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 border-t bg-white">
              <div className="flex gap-2 mb-2">
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { handleUserMessage(chatInput); } }}
                  className="flex-1 px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:outline-none"
                  placeholder="Type your question here..."
                />
                <button onClick={() => handleUserMessage(chatInput)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
                  Send
                </button>
              </div>
              <div className="flex flex-wrap gap-1 text-xs">
                <button onClick={() => handleUserMessage('How do I vote?')} className="bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-full">
                  📝 How to vote?
                </button>
                <button onClick={() => handleUserMessage('Login help')} className="bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-full">
                  🔐 Login
                </button>
                <button onClick={() => handleUserMessage('Show video')} className="bg-red-100 hover:bg-red-200 px-2 py-1 rounded-full text-red-700">
                  📹 Video
                </button>
                <button onClick={() => handleUserMessage('Accessibility')} className="bg-green-100 hover:bg-green-200 px-2 py-1 rounded-full text-green-700">
                  ♿ Help
                </button>
                <button onClick={() => handleUserMessage('Problems')} className="bg-orange-100 hover:bg-orange-200 px-2 py-1 rounded-full text-orange-700">
                  🔧 Issues
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button onClick={() => setChatOpen(true)} className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full px-6 py-4 shadow-2xl hover:shadow-3xl transition-all hover:scale-105 font-bold flex items-center gap-2">
            <span className="text-2xl">💬</span> Help Assistant
          </button>
        )}
      </div>

      {/* Video Tutorial Modal */}
      {showVideoModal && currentVideo && (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-[100] flex items-center justify-center p-4" onClick={() => setShowVideoModal(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-4 flex justify-between items-center rounded-t-2xl">
              <div>
                <h3 className="text-2xl font-bold">{currentVideo.title}</h3>
                <p className="text-sm opacity-90">{currentVideo.description}</p>
              </div>
              <button onClick={() => setShowVideoModal(false)} className="text-2xl hover:bg-white hover:bg-opacity-20 rounded-full w-10 h-10">
                ✕
              </button>
            </div>
            
            <div className="p-6">
              {/* Video placeholder - in production, embed actual video */}
              <div className="bg-gray-900 aspect-video rounded-xl mb-6 flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="text-6xl mb-4">▶️</div>
                  <p className="text-xl font-bold">Video Tutorial</p>
                  <p className="text-sm opacity-75">Visual demonstration of the process</p>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-xl mb-4">
                <h4 className="font-bold text-lg mb-3 text-blue-900">📋 Step-by-Step Guide:</h4>
                <div className="space-y-2">
                  {currentVideo.steps.map((step, index) => (
                    <div key={index} className="flex items-start gap-3 bg-white p-3 rounded-lg">
                      <div className="text-lg">{step.includes('Problem:') ? '⚠️' : '✅'}</div>
                      <div className="flex-1 text-sm">{step}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => {
                    speak('Playing video tutorial for ' + currentVideo.title);
                    // In production, play video
                  }}
                  className="flex-1 bg-red-500 text-white py-3 rounded-lg font-bold hover:bg-red-600 flex items-center justify-center gap-2"
                >
                  ▶️ Play Video
                </button>
                <button 
                  onClick={() => {
                    currentVideo.steps.forEach((step, i) => {
                      setTimeout(() => speak(step), i * 3000);
                    });
                  }}
                  className="flex-1 bg-indigo-500 text-white py-3 rounded-lg font-bold hover:bg-indigo-600 flex items-center justify-center gap-2"
                >
                  🔊 Read Steps
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AbleVote;