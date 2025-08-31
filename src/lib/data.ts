export type CommunityPost = {
  id: string;
  author: {
    name: string;
    avatar: string;
  };
  action: string;
  timestamp: string;
  type: 'milestone' | 'custom';
};

export const communityFeed: CommunityPost[] = [
  {
    id: '1',
    author: { name: 'Aarav Sharma', avatar: '/avatars/aarav.png' },
    action: 'Completed the milestone: "Build a Portfolio Website".',
    timestamp: '2 hours ago',
    type: 'milestone',
  },
  {
    id: '2',
    author: { name: 'Priya Patel', avatar: '/avatars/priya.png' },
    action: 'Just landed my dream internship as a UX Designer! All the hard work paid off.',
    timestamp: '5 hours ago',
    type: 'custom',
  },
  {
    id: '3',
    author: { name: 'Rohan Gupta', avatar: '/avatars/rohan.png' },
    action: 'Finished the "Day in a Life" simulation for a Product Manager.',
    timestamp: '1 day ago',
    type: 'milestone',
  },
  {
    id: '4',
    author: { name: 'Sneha Reddy', avatar: '/avatars/sneha.png' },
    action: 'Feeling motivated after a great study session with my group!',
    timestamp: '2 days ago',
    type: 'custom',
  },
];

export type Milestone = {
  id: string;
  title: string;
  description: string;
  duration: string;
};

export type Career = {
  id: string;
  title: string;
  field: string;
  description: string;
  image: string;
  profile: {
    name: string;
    title: string;
    company: string;
    avatar: string;
  };
  timeline: Milestone[];
};

export const careers: Career[] = [
  {
    id: 'software-engineer',
    title: 'Software Engineer',
    field: 'Technology',
    description: 'Build and maintain software applications, from web apps to mobile solutions. A field with high demand and creative problem-solving.',
    image: 'https://picsum.photos/600/400',
    profile: {
      name: 'Vikram Singh',
      title: 'Senior Software Engineer',
      company: 'InnovateTech',
      avatar: '/avatars/vikram.png',
    },
    timeline: [
      { id: 'swe-1', title: 'Master Programming Fundamentals', description: 'Learn languages like Python, Java, or JavaScript.', duration: '3 Months' },
      { id: 'swe-2', title: 'Learn Data Structures & Algorithms', description: 'Understand core concepts for efficient coding.', duration: '4 Months' },
      { id: 'swe-3', title: 'Build a Portfolio Project', description: 'Create a full-stack web application to showcase skills.', duration: '3 Months' },
      { id: 'swe-4', title: 'Contribute to Open Source', description: 'Collaborate on a real-world project.', duration: 'Ongoing' },
      { id: 'swe-5', title: 'Prepare for Technical Interviews', description: 'Practice coding challenges and system design.', duration: '2 Months' },
      { id: 'swe-6', title: 'Land an Internship/First Job', description: 'Apply skills in a professional environment.', duration: 'Goal' },
    ],
  },
  {
    id: 'ui-ux-designer',
    title: 'UI/UX Designer',
    field: 'Design',
    description: 'Craft intuitive and visually appealing digital experiences. Focus on user research, wireframing, and creating beautiful interfaces.',
    image: 'https://picsum.photos/600/400',
    profile: {
      name: 'Ananya Joshi',
      title: 'Lead Product Designer',
      company: 'CreativeMinds',
      avatar: '/avatars/ananya.png',
    },
    timeline: [
      { id: 'ux-1', title: 'Learn Design Principles', description: 'Study typography, color theory, and layout.', duration: '2 Months' },
      { id: 'ux-2', title: 'Master Design Tools', description: 'Become proficient in Figma, Sketch, or Adobe XD.', duration: '3 Months' },
      { id: 'ux-3', title: 'Understand User Research', description: 'Learn how to conduct interviews and create user personas.', duration: '2 Months' },
      { id: 'ux-4', title: 'Create a UX Case Study', description: 'Document your design process for a sample project.', duration: '3 Months' },
      { id: 'ux-5', title: 'Build a Design Portfolio', description: 'Showcase 3-5 of your best projects.', duration: '2 Months' },
      { id: 'ux-6', title: 'Network with Designers', description: 'Attend meetups and connect with professionals on LinkedIn.', duration: 'Ongoing' },
    ],
  },
  {
    id: 'data-scientist',
    title: 'Data Scientist',
    field: 'Analytics',
    description: 'Analyze complex data to uncover insights and drive business decisions. A blend of statistics, programming, and domain expertise.',
    image: 'https://picsum.photos/600/400',
    profile: {
      name: 'Aditya Mehta',
      title: 'Principal Data Scientist',
      company: 'DataDriven Inc.',
      avatar: '/avatars/aditya.png',
    },
    timeline: [
      { id: 'ds-1', title: 'Strengthen Math & Statistics', description: 'Review linear algebra, calculus, and probability.', duration: '3 Months' },
      { id: 'ds-2', title: 'Learn Python for Data Science', description: 'Master libraries like Pandas, NumPy, and Scikit-learn.', duration: '4 Months' },
      { id: 'ds-3', title: 'Study Machine Learning Concepts', description: 'Understand various algorithms and their applications.', duration: '4 Months' },
      { id: 'ds-4', title: 'Complete a Kaggle Competition', description: 'Apply your skills to a real-world dataset.', duration: '2 Months' },
      { id: 'ds-5', title: 'Build an End-to-End ML Project', description: 'From data collection to model deployment.', duration: '3 Months' },
      { id: 'ds-6', title: 'Develop Business Acumen', description: 'Learn how data insights translate to business value.', duration: 'Ongoing' },
    ],
  },
];

export const studyGroups = [
    { id: '1', title: 'Frontend Wizards', topic: 'React & Next.js', members: 12, capacity: 20 },
    { id: '2', title: 'Python Coders', topic: 'Data Structures & Algorithms', members: 8, capacity: 15 },
    { id: '3', title: 'Design Thinkers', topic: 'UI/UX Case Studies', members: 15, capacity: 25 },
    { id: '4', title: 'AI Explorers', topic: 'Machine Learning Projects', members: 5, capacity: 10 },
]

export const meetups = [
    { id: '1', title: 'Bangalore Frontend Meetup', date: 'Oct 26, 2024', location: 'Virtual', topic: 'State of React 2024' },
    { id: '2', title: 'Pune UX Circle', date: 'Nov 5, 2024', location: 'InnovateHub, Pune', topic: 'Designing for Accessibility' },
    { id: '3', title: 'Hyderabad Data Conf', date: 'Nov 12, 2024', location: 'Tech Park, Hyderabad', topic: 'Trends in Big Data' },
]

export const getCareerById = (id: string) => careers.find(c => c.id === id);
