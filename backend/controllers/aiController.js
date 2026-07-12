const Course = require('../models/Course');
const Blog = require('../models/Blog');
const User = require('../models/User');
const QuizAttempt = require('../models/QuizAttempt');
const SearchLog = require('../models/SearchLog');
const NotifySignup = require('../models/NotifySignup');
const CourseView = require('../models/CourseView');
const { z } = require('zod');

// ── Zod Schema for AI question ────────────────────────────────────────────────
const QuestionSchema = z.object({
  question:    z.string().min(10),
  options:     z.array(z.string().min(1)).length(4),
  answer:      z.number().int().min(0).max(3),
  explanation: z.string().min(10),
  difficulty:  z.enum(['easy', 'medium', 'hard']),
  topic:       z.string().min(1),
});

// ── Gemini lazy initializer ───────────────────────────────────────────────────
let geminiModel = null;
function getGeminiModel() {
  if (!geminiModel) {
    if (!process.env.GEMINI_API_KEY) return null;
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    geminiModel = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
      }
    });
  }
  return geminiModel;
}

// ── Mock Questions Fallback ───────────────────────────────────────────────────
const MOCK_QUESTIONS = {
  easy: [
    {
      question: 'Which hook is used to manage local component state in React?',
      options: ['useEffect', 'useState', 'useContext', 'useRef'],
      answer: 1,
      explanation: 'useState is the primary hook for managing local state in a functional component.',
      difficulty: 'easy', topic: 'React',
    },
    {
      question: 'What does CSS stand for?',
      options: ['Computer Style Sheets', 'Cascading Style Sheets', 'Creative Style System', 'Color Styling Syntax'],
      answer: 1,
      explanation: 'CSS stands for Cascading Style Sheets, used to style HTML documents.',
      difficulty: 'easy', topic: 'CSS',
    },
    {
      question: 'Which Python keyword is used to define a function?',
      options: ['func', 'function', 'def', 'define'],
      answer: 2,
      explanation: 'In Python, functions are defined using the `def` keyword.',
      difficulty: 'easy', topic: 'Python',
    },
  ],
  medium: [
    {
      question: 'What is the time complexity of binary search?',
      options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
      answer: 1,
      explanation: 'Binary search halves the search space at each step, giving O(log n) time complexity.',
      difficulty: 'medium', topic: 'DSA',
    },
    {
      question: 'Which HTTP method is idempotent but NOT safe?',
      options: ['GET', 'PUT', 'POST', 'HEAD'],
      answer: 1,
      explanation: 'PUT is idempotent (same result if called multiple times) but not safe (it modifies data).',
      difficulty: 'medium', topic: 'System Design',
    },
    {
      question: 'In React, what does the second argument of useEffect control?',
      options: [
        'The component to render',
        'The effect cleanup function',
        'When the effect re-runs (dependency array)',
        'The priority of the effect',
      ],
      answer: 2,
      explanation: 'The dependency array tells React when to re-run the effect — only when listed values change.',
      difficulty: 'medium', topic: 'React',
    },
  ],
  hard: [
    {
      question: "Which data structure underlies JavaScript's Map for O(1) average lookup?",
      options: ['Red-Black Tree', 'Hash Table', 'Skip List', 'B+ Tree'],
      answer: 1,
      explanation: "JavaScript's Map uses a hash table internally, giving O(1) average-case get/set operations.",
      difficulty: 'hard', topic: 'JavaScript',
    },
    {
      question: 'In CAP theorem, a system that chooses CP during a partition will sacrifice:',
      options: ['Consistency', 'Partition tolerance', 'Availability', 'Durability'],
      answer: 2,
      explanation: 'A CP system prioritises Consistency and Partition Tolerance, sacrificing Availability.',
      difficulty: 'hard', topic: 'System Design',
    },
    {
      question: 'What is the output of: [1,2,3].reduce((acc, x) => ({...acc, [x]: x*x}), {})?',
      options: ['{1:1, 2:4, 3:9}', '[1,4,9]', '{1,4,9}', 'undefined'],
      answer: 0,
      explanation: 'reduce builds an object mapping each number to its square: {1:1, 2:4, 3:9}.',
      difficulty: 'hard', topic: 'JavaScript',
    },
  ],
};

function getMockQuestion(difficulty) {
  const pool = MOCK_QUESTIONS[difficulty] || MOCK_QUESTIONS.medium;
  return pool[Math.floor(Math.random() * pool.length)];
}

// ── Search Mock Data Fallback ────────────────────────────────────────────────
const MOCK_SEARCH_DATA = [
  { id:'c1',  category:'course',     label:'React for Beginners',            href:'/courses',    meta:'24 lessons' },
  { id:'c2',  category:'course',     label:'Advanced React Patterns',         href:'/courses',     meta:'18 lessons' },
  { id:'c3',  category:'course',     label:'Python Crash Course',             href:'/courses',       meta:'30 lessons' },
  { id:'c4',  category:'course',     label:'Data Science with Python',        href:'/courses',    meta:'40 lessons' },
  { id:'c5',  category:'course',     label:'Node.js & Express API',           href:'/courses',     meta:'22 lessons' },
  { id:'c6',  category:'course',     label:'System Design Fundamentals',      href:'/courses',      meta:'16 lessons' },
  { id:'c7',  category:'course',     label:'DSA Masterclass',                 href:'/courses',    meta:'60 lessons' },
  { id:'c8',  category:'course',     label:'Next.js 14 Full Stack',           href:'/courses',   meta:'35 lessons' },
  { id:'c9',  category:'course',     label:'DevOps with Docker & Kubernetes', href:'/courses', meta:'28 lessons' },
  { id:'c10', category:'course',     label:'TypeScript Deep Dive',            href:'/courses',    meta:'20 lessons' },
  { id:'c11', category:'course',     label:'Machine Learning with Python',    href:'/courses',          meta:'50 lessons' },
  { id:'c12', category:'course',     label:'GraphQL API Development',         href:'/courses',        meta:'26 lessons' },
  { id:'b1',  category:'blog',       label:'Understanding React Hooks',       href:'/blog',           meta:'by Jeet'    },
  { id:'b2',  category:'blog',       label:'Python Tips for Data Scientists', href:'/blog',      meta:'by Meera'   },
  { id:'b3',  category:'blog',       label:'Building REST APIs with Node.js', href:'/blog',           meta:'by Arjun'   },
  { id:'b4',  category:'blog',       label:'System Design Interview Prep',    href:'/blog',    meta:'by Priya'   },
  { id:'b5',  category:'blog',       label:'Getting Started with DevOps',     href:'/blog',          meta:'by Vikram'  },
  { id:'b6',  category:'blog',       label:'Next.js App Router Deep Dive',    href:'/blog',     meta:'by Meera'   },
  { id:'t1',  category:'topic',      label:'React',                           href:'/topics/react'                },
  { id:'t2',  category:'topic',      label:'Python',                          href:'/topics/python'               },
  { id:'t3',  category:'topic',      label:'Data Science',                    href:'/topics/data-science'         },
  { id:'t4',  category:'topic',      label:'Node.js',                         href:'/topics/nodejs'               },
  { id:'t5',  category:'topic',      label:'System Design',                   href:'/topics/system-design'        },
  { id:'t6',  category:'topic',      label:'DSA',                             href:'/topics/dsa'                  },
  { id:'t7',  category:'topic',      label:'Next.js',                         href:'/topics/nextjs'               },
  { id:'t8',  category:'topic',      label:'DevOps',                          href:'/topics/devops'               },
  { id:'t9',  category:'topic',      label:'TypeScript',                      href:'/topics/typescript'           },
  { id:'t10', category:'topic',      label:'Machine Learning',                href:'/topics/machine-learning'     },
  { id:'i1',  category:'instructor', label:'Jeet Mehta',                      href:'/instructors/jeet',           meta:'12 courses' },
  { id:'i2',  category:'instructor', label:'Meera Sharma',                    href:'/instructors/meera',          meta:'8 courses'  },
  { id:'i3',  category:'instructor', label:'Arjun Kapoor',                    href:'/instructors/arjun',          meta:'5 courses'  },
  { id:'i4',  category:'instructor', label:'Priya Nair',                      href:'/instructors/priya',          meta:'9 courses'  },
  { id:'i5',  category:'instructor', label:'Vikram Singh',                    href:'/instructors/vikram',         meta:'7 courses'  },
];

function scoreItem(item, q) {
  const label = (item.label || '').toLowerCase();
  const cat   = (item.category || '').toLowerCase();
  if (!label) return 0;
  if (label === q)          return 100;
  if (label.startsWith(q)) return 80;
  if (label.includes(q))   return 60;
  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length > 1 && tokens.every(t => label.includes(t))) return 40;
  if (cat.includes(q))     return 20;
  return 0;
}

// ── Controller Methods ────────────────────────────────────────────────────────

// 1. Generate Quiz Question via Google Gemini API (or Mock Fallback)
exports.generateQuestion = async (req, res) => {
  const { difficulty = 'medium', topic = 'programming', exclude = [] } = req.body;

  const diffParsed = z.enum(['easy','medium','hard']).safeParse(difficulty);
  if (!diffParsed.success) return res.status(400).json({ error: 'Invalid difficulty' });

  const model = getGeminiModel();

  if (model) {
    try {
      const prompt = `You are a coding quiz generator. Generate ONE multiple-choice question.
Return ONLY valid JSON matching exactly this schema:
{
  "question": "string (the question text, min 10 chars)",
  "options": ["option A", "option B", "option C", "option D"],
  "answer": 0,
  "explanation": "string explaining why the answer is correct",
  "difficulty": "${difficulty}",
  "topic": "${topic}"
}
"answer" is the 0-based index of the correct option.
Make the question appropriate for ${difficulty} level.
Avoid these recently used questions: ${exclude.slice(-3).join(' | ') || 'none'}.

Generate a ${difficulty} question about ${topic}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const raw    = JSON.parse(text);
      const parsed = QuestionSchema.safeParse(raw);
      if (!parsed.success) throw new Error('Schema validation failed: ' + parsed.error.message);

      return res.json({ question: parsed.data, source: 'ai' });
    } catch (err) {
      console.error('Gemini API error, falling back to mock:', err.message);
    }
  }

  const question = getMockQuestion(difficulty);
  res.json({ question, source: 'mock' });
};

// 2. Log Quiz Attempts
exports.saveAttempt = async (req, res) => {
  const schema = z.object({
    sessionId:  z.string().min(1),
    topic:      z.string().optional(),
    difficulty: z.enum(['easy','medium','hard']).optional(),
    correct:    z.boolean(),
    question:   z.string().optional(),
    source:     z.enum(['ai','mock']).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.errors[0].message });

  try {
    await QuizAttempt.create(parsed.data);
    res.json({ success: true });
  } catch (err) {
    res.json({ success: true }); // non-critical
  }
};

// 3. Smart Search logic (combines MongoDB + fallback mock details)
exports.smartSearch = async (req, res) => {
  const q     = (req.query.q || '').trim().toLowerCase();
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 20);
  if (!q) return res.json({ results: [], total: 0, query: '' });

  let dataset = [...MOCK_SEARCH_DATA];

  try {
    const [dbCourses, dbBlogs, dbEducators] = await Promise.all([
      Course.find({}).populate('instructor').catch(() => []),
      Blog.find({ isApproved: true }).populate('author').catch(() => []),
      User.find({ role: 'Educator' }).catch(() => [])
    ]);

    const formattedCourses = (dbCourses || []).map(c => ({
      id: c._id ? c._id.toString() : Math.random().toString(),
      category: 'course',
      label: c.title || 'Untitled Course',
      href: `/courses`,
      meta: c.duration || 'Flexible lessons'
    }));

    const formattedResources = [];
    (dbCourses || []).forEach(c => {
      (c.resources || []).forEach(r => {
        formattedResources.push({
          id: r._id ? r._id.toString() : Math.random().toString(),
          category: 'resource',
          label: r.name || 'Untitled Resource',
          href: r.url || '#',
          meta: `${c.title} (${r.type || 'PDF'})`
        });
      });
    });

    const formattedBlogs = (dbBlogs || []).map(b => ({
      id: b._id ? b._id.toString() : Math.random().toString(),
      category: 'blog',
      label: b.title || 'Untitled Blog',
      href: `/blog`,
      meta: `by ${b.author?.name || 'Anonymous'}`
    }));

    const formattedEducators = (dbEducators || []).map(e => ({
      id: e._id ? e._id.toString() : Math.random().toString(),
      category: 'instructor',
      label: e.name || 'Anonymous Instructor',
      href: '#',
      meta: 'Expert Mentor'
    }));

    dataset = [
      ...formattedCourses, 
      ...formattedResources, 
      ...formattedBlogs, 
      ...formattedEducators, 
      ...MOCK_SEARCH_DATA
    ];
  } catch (err) {
    console.error('Failed to query DB for search, using mock data only:', err.message);
  }

  const catOrder = ['course','resource','blog','topic','instructor'];
  const results = dataset
    .map(item => ({ item, score: scoreItem(item, q) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score !== a.score
      ? b.score - a.score
      : catOrder.indexOf(a.item.category) - catOrder.indexOf(b.item.category))
    .slice(0, limit)
    .map(x => x.item);

  SearchLog.create({ query: q, resultCount: results.length }).catch(() => {});

  res.json({ results, total: results.length, query: q });
};

// 4. Trending popular tags
exports.popularSearchTags = (_req, res) => {
  res.json({ tags: ['React','Python','Data Science','Node.js','System Design','DSA','Next.js','DevOps'] });
};

// 5. Course Waitlist / Notification SignUp
exports.courseNotify = async (req, res) => {
  const schema = z.object({
    email:    z.string().email('Invalid email address'),
    courseId: z.string().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message });
  }
  const { email, courseId } = parsed.data;

  try {
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (!existingUser) {
      return res.status(400).json({ error: 'Email is not registered. Please create an account first.' });
    }

    const existingSub = await NotifySignup.findOne({ email: email.toLowerCase(), courseId });
    if (existingSub) {
      return res.status(400).json({ 
        error: courseId === 'Newsletter' 
          ? 'You are already subscribed to this newsletter.' 
          : 'You are already on the waitlist for this course.' 
      });
    }

    await NotifySignup.create({ email: email.toLowerCase(), courseId });

    // Notify all admin roles
    const Notification = require('../models/Notification');
    const admins = await User.find({ role: 'Admin' });
    for (const admin of admins) {
      await Notification.create({
        user: admin._id,
        title: courseId === 'Newsletter' ? 'New Subscribed User' : 'New Waitlist Registration',
        message: `${email} has subscribed to ${courseId === 'Newsletter' ? 'the newsletter waitlist' : `course waitlist: ${courseId}`}.`,
        type: 'Alert'
      });
    }

    res.json({ success: true, message: `We'll notify ${email} when ${courseId} launches!` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to record waitlist notification' });
  }
};

// 6. Course View Logging
exports.courseView = async (req, res) => {
  const schema = z.object({
    courseId:  z.string().min(1),
    sessionId: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid payload' });

  try {
    await CourseView.create(parsed.data);
    res.json({ success: true });
  } catch (err) {
    res.json({ success: true });
  }
};

// 7. AI Tutor chatbot for lectures
exports.aiTutor = async (req, res) => {
  const { courseTitle, lectureTitle, question, history = [] } = req.body;
  if (!question) return res.status(400).json({ error: 'Question is required' });

  const model = getGeminiModel();

  if (model) {
    try {
      // Build conversation turns
      let prompt = `You are a friendly, highly knowledgeable AI Academic Mentor on the Enginow Ed-Tech platform. 
The student is studying the course: "${courseTitle || 'Computer Science'}" and is currently on the lesson: "${lectureTitle || 'Core Concept'}".

Instructions:
- Provide accurate, simple, and detailed explanations suitable for a student.
- If they ask for code, write clean, well-commented code blocks.
- Keep responses encouraging and educational.
\n`;

      if (history.length > 0) {
        prompt += `Previous discussion:\n`;
        history.forEach(h => {
          prompt += `${h.role === 'user' ? 'Student' : 'Tutor'}: ${h.content}\n`;
        });
      }

      prompt += `Student: ${question}\nTutor:`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return res.json({ reply: text, source: 'ai' });
    } catch (err) {
      console.error('Gemini AI Tutor error, using fallback:', err.message);
    }
  }

  // Fallback Tutor Reply
  const fallbacks = [
    `That is an excellent question regarding ${lectureTitle || 'this topic'}! In computer science, we always look for optimal solutions. Could you tell me more about what specific error or concept is confusing?`,
    `Great point! In the context of ${courseTitle || 'this course'}, this is critical. For example, memory management and CPU scheduling are essential to understand performance limits.`,
    `To solve this, try breaking the problem down into smaller base cases. If you are coding, write down the pseudocode first before translating it to syntax!`
  ];
  const reply = fallbacks[Math.floor(Math.random() * fallbacks.length)];
  res.json({ reply, source: 'mock' });
};
