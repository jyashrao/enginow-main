const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load Models
const Course = require('./models/Course');
const User = require('./models/User');
const Internship = require('./models/Internship');
const Training = require('./models/Training');
const Ticket = require('./models/Ticket');
const Blog = require('./models/Blog');
const Resource = require('./models/Resource');
const Application = require('./models/Application');

// Load env vars
dotenv.config();

const users = [
  {
    name: 'Admin User',
    email: 'admin@enginow.in',
    password: 'password123',
    role: 'Admin',
  },
  {
    name: 'Student User',
    email: 'student@enginow.in',
    password: 'password123',
    role: 'Student',
  },
  {
    name: 'Recruiter User',
    email: 'recruiter@enginow.in',  
    password: 'password123',
    role: 'Recruiter',
  },
];

const internships = [
  { title: 'Frontend Developer Intern', company: 'Enginow Tech', location: 'Remote', stipend: '₹10k - 15k / mo', type: 'Pre-Placement Offer', category: 'Web Development', description: 'Work with React, NextJS, and Tailwind CSS to build real-world user panels.', requirements: ['ReactJS', 'Tailwind CSS', 'Git'] },
  { title: 'AI & Data Science Intern', company: 'NextGen Solutions', location: 'Hybrid', stipend: '₹12k / mo', type: '2 Months', category: 'AI', description: 'Assist in cleaning datasets, refining PyTorch models, and deploying pipeline triggers.', requirements: ['Python', 'PyTorch', 'Data Analysis'] },
  { title: 'Backend Engineering Intern', company: 'CloudScale', location: 'Remote', stipend: '₹15k / mo', type: '3 Months', category: 'Web Development', description: 'Help manage MongoDB databases, setup Redis caching, and deploy Docker nodes.', requirements: ['NodeJS', 'Express', 'MongoDB'] },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Course.deleteMany();
    await User.deleteMany();
    await Internship.deleteMany();
    await Training.deleteMany();
    await Ticket.deleteMany();
    await Blog.deleteMany();
    await Resource.deleteMany();
    await Application.deleteMany();
    console.log('Old data cleared...');

    // 1. Create Users first to get IDs
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@enginow.in',
      password: 'password123',
      role: 'Admin',
    });

    const educatorUser = await User.create({
      name: 'Rahul Educator',
      email: 'teacher@enginow.in',
      password: 'password123',
      role: 'Educator',
      teacherId: 'EDU-2026-0001'
    });

    // Seed educator@enginow.in alias to match standard domain pattern
    await User.create({
      name: 'Rahul Educator',
      email: 'educator@enginow.in',
      password: 'password123',
      role: 'Educator',
      teacherId: 'EDU-2026-0002'
    });

    const recruiterUserObj = await User.create({
      name: 'Recruiter User',
      email: 'recruiter@enginow.in',
      password: 'password123',
      role: 'Recruiter',
    });

    const studentUserObj = await User.create({
      name: 'Student User',
      email: 'student@enginow.in',
      password: 'password123',
      role: 'Student',
    });

    // 2. Create Courses linked to the Educator ID with modular syllabi (Modules & Lectures)
    const coursesWithIds = [
      { 
        title: 'Data Structures & Algorithms', 
        instructor: educatorUser._id, 
        duration: '40 Hrs', 
        rating: 4.8, 
        tag: 'Bestseller', 
        category: 'DSA',
        modules: [
          {
            title: 'Week 1: Introduction & Analysis',
            description: 'Learn complexity analysis and foundational array concepts.',
            order: 1,
            lectures: [
              {
                title: '1.1 Time & Space Complexity',
                contentType: 'Video',
                videoUrl: 'https://www.youtube.com/embed/V6mKVRU1evU', // Example embed
                duration: '15 mins',
                order: 1,
                resources: [{ name: 'Syllabus PDF', url: 'https://enginow.in/resources/dsa_syllabus.pdf' }]
              },
              {
                title: '1.2 Arrays & Memory Allocation',
                contentType: 'Video',
                videoUrl: 'https://www.youtube.com/embed/NpWd10-u1Uo',
                duration: '22 mins',
                order: 2
              }
            ]
          },
          {
            title: 'Week 2: Linked Lists & Pointers',
            description: 'Master dynamic memory and pointers through linked list nodes.',
            order: 2,
            lectures: [
              {
                title: '2.1 Singly Linked Lists',
                contentType: 'Video',
                videoUrl: 'https://www.youtube.com/embed/R9PTBwOzraw',
                duration: '25 mins',
                order: 1
              },
              {
                title: '2.2 Coding Challenge: Reverse a Linked List',
                contentType: 'CodeChallenge',
                markdownContent: '### Reverse Linked List\n\nGiven the `head` of a singly linked list, reverse the list, and return *the reversed list*.\n\n**Example:**\n\n`Input: head = [1,2,3]\nOutput: [3,2,1]`',
                duration: '15 mins',
                order: 2
              }
            ]
          }
        ]
      },
      { 
        title: 'Full Stack MERN Bootcamp', 
        instructor: educatorUser._id, 
        duration: '60 Hrs', 
        rating: 4.9, 
        tag: 'New', 
        category: 'Web Development',
        modules: [
          {
            title: 'Module 1: React Basics',
            description: 'Introduction to component-based architectures.',
            order: 1,
            lectures: [
              {
                title: '1.1 Intro to JSX & Props',
                contentType: 'Video',
                videoUrl: 'https://www.youtube.com/embed/Ke90Tje7VS0',
                duration: '18 mins',
                order: 1
              },
              {
                title: '1.2 Component Hooks & state management',
                contentType: 'Video',
                videoUrl: 'https://www.youtube.com/embed/O6P86uwfdGP0',
                duration: '25 mins',
                order: 2
              }
            ]
          }
        ]
      },
      { 
        title: 'Operating Systems Mastery', 
        instructor: adminUser._id, 
        duration: '25 Hrs', 
        rating: 4.7, 
        tag: null, 
        category: 'Core Engineering',
        modules: [
          {
            title: 'Chapter 1: Kernels & Processes',
            description: 'Processes, Threads, and Scheduling.',
            order: 1,
            lectures: [
              {
                title: '1.1 Process States & Context Switching',
                contentType: 'Video',
                videoUrl: 'https://www.youtube.com/embed/14d0o_Zz11A',
                duration: '20 mins',
                order: 1
              }
            ]
          }
        ]
      },
    ];

    const seededCourses = await Course.insertMany(coursesWithIds);
    const seededInternships = await Internship.insertMany(internships);

    // 3. Create Training Programs linked to Instructor IDs
    const trainingPrograms = [
      {
        title: 'Full-Stack Web Development Bootcamp',
        description: 'Complete hands-on vocational training in MongoDB, Express, React, NodeJS, and Cloud Deployment.',
        duration: '12 Weeks',
        instructor: educatorUser._id,
        category: 'Web Development',
        requirements: ['Basic HTML/CSS', 'Javascript knowledge'],
        isOpen: true
      },
      {
        title: 'Machine Learning Operations (MLOps)',
        description: 'Learn to deploy, monitor, and scale AI models in enterprise cloud platforms.',
        duration: '8 Weeks',
        instructor: adminUser._id,
        category: 'AI',
        requirements: ['Python', 'Machine Learning basics'],
        isOpen: true
      }
    ];

    const seededTrainings = await Training.insertMany(trainingPrograms);

    // 4. Create Initial Support Ticket for Student
    const sampleTicket = await Ticket.create({
      user: studentUserObj._id,
      subject: 'React Course Quiz Bug',
      message: 'When I take the AI quiz, it does not record my score to my profile, and logging fails.',
      priority: 'High',
      status: 'In-Progress',
      replies: [
        {
          sender: adminUser._id,
          message: 'Hello, we are investigating this issue. The anonymous tracking session ID is being corrected.',
          createdAt: new Date(Date.now() - 3600000) // 1 hr ago
        }
      ]
    });

    // 5. Update student progress with seeded Course lecture completion
    const dsaCourse = seededCourses[0];
    const lecture1Id = dsaCourse.modules[0].lectures[0]._id.toString();

    studentUserObj.progress = [
      {
        course: dsaCourse._id,
        lessonsCompleted: [lecture1Id],
        percentComplete: 25, // 1 out of 4 total lectures is 25%
        lastAccessed: new Date()
      }
    ];
    await studentUserObj.save();

    // 6. Create Initial Approved Blogs linked to seeded Users
    const sampleBlogs = [
      {
        title: 'Mastering React 19 State Management',
        content: 'React 19 introduces a variety of new features that simplify state management, from actions to new hooks. Actions allow async data mutations with automatic loading state handling. This guide covers how to leverage the new useTransition hook for database syncs, how the new useActionState simplifies form statuses, and how server components integrate directly with actions to reduce boilerplates. In this devlog, we will walk through a complete implementation of a collaborative workspace utilizing these state managers.',
        author: adminUser._id,
        isApproved: true,
      },
      {
        title: 'How to Ace Technical System Design Interviews',
        content: 'System design interviews can be daunting, but breaking them down into logical steps makes them highly manageable. Start by clarifying requirements, estimating scale (CPU, RAM, bandwidth), mapping high-level databases, detailing component scaling, and resolving cache invalidations. In this guide, we discuss typical mistakes candidates make, how to design scalable load balancing topologies, and why database replication is crucial for high-availability targets.',
        author: educatorUser._id,
        isApproved: true,
      },
      {
        title: 'Getting Started with MLOps Pipelines',
        content: 'Machine Learning operations are the core backbone of building AI products. In this blog, we explore DVC for data versioning, MLflow for experiment tracking, and GitHub Actions for continuous deployment. Discover how to create Docker containers for model execution, monitor latency drifts using Prometheus, and deploy models securely to Kubernetes pods with automated rollbacks.',
        author: studentUserObj._id,
        isApproved: true,
      }
    ];
    await Blog.insertMany(sampleBlogs);

    // 7. Seed initial resources
    const sampleResources = [
      {
        name: 'DSA Study Cheat Sheet',
        type: 'PDF',
        url: 'https://enginow.in/resources/dsa_cheat_sheet.pdf',
        uploadedBy: adminUser._id,
      },
      {
        name: 'MERN Stack Developer Guide',
        type: 'PDF',
        url: 'https://enginow.in/resources/mern_guide.pdf',
        uploadedBy: educatorUser._id,
      }
    ];
    await Resource.insertMany(sampleResources);

    // 8. Seed initial applications
    if (studentUserObj && seededInternships.length > 0) {
      await Application.create([
        {
          user: studentUserObj._id,
          appliedFor: seededInternships[0]._id,
          onModel: 'Internship',
          status: 'Pending',
          resumeUrl: 'https://docs.google.com/document/d/1zdjFFz5I5s1rYnHNhb3cmd7kyhWPOV8I/edit?usp=drive_link',
          appliedAt: new Date(Date.now() - 86400000 * 2), // 2 days ago
        },
        {
          user: studentUserObj._id,
          appliedFor: seededInternships[1]._id,
          onModel: 'Internship',
          status: 'Accepted',
          resumeUrl: 'https://docs.google.com/document/d/1zdjFFz5I5s1rYnHNhb3cmd7kyhWPOV8I/edit?usp=drive_link',
          appliedAt: new Date(Date.now() - 86400000), // 1 day ago
        }
      ]);
    }
    if (studentUserObj && seededTrainings.length > 0) {
      await Application.create([
        {
          user: studentUserObj._id,
          appliedFor: seededTrainings[0]._id,
          onModel: 'Training',
          status: 'Pending',
          resumeUrl: 'https://docs.google.com/document/d/1zdjFFz5I5s1rYnHNhb3cmd7kyhWPOV8I/edit?usp=drive_link',
          appliedAt: new Date(Date.now() - 86400000 * 3), // 3 days ago
        }
      ]);
    }
    console.log('Applications Seeded Successfully! ✅');

    console.log('Data & Users Seeded Successfully! ✅');
    process.exit();
  } catch (err) {
    console.error(`Error with seeding: ${err.message} ❌`);
    process.exit(1);
  }
};

seedDatabase();
