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
  timeline: Milestone[]; // This is the mentor's personal story/journey
  roadmap: Milestone[]; // This is the template for the user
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
      { id: 'swe-t-1', title: 'Graduated with a B.Tech in CS', description: 'Completed my degree with a focus on algorithms.', duration: '2018' },
      { id: 'swe-t-2', title: 'First Job as a Junior Developer', description: 'Joined a startup and learned to build web applications with Ruby on Rails.', duration: '2018-2020' },
      { id: 'swe-t-3', title: 'Transitioned to a Full-Stack Role', description: 'Promoted to a role involving both frontend (React) and backend development.', duration: '2020-2022' },
      { id: 'swe-t-4', title: 'Joined InnovateTech as a Senior Engineer', description: 'Specializing in scalable cloud infrastructure and leading a small team.', duration: '2022-Present' },
    ],
    roadmap: [
      { id: 'swe-r-1', title: 'Master Programming Fundamentals', description: 'Learn a versatile language like Python or JavaScript.', duration: '3 Months' },
      { id: 'swe-r-2', title: 'Learn Data Structures & Algorithms', description: 'Understand core concepts for efficient coding and problem-solving.', duration: '4 Months' },
      { id: 'swe-r-3', title: 'Build a Portfolio Project', description: 'Create a full-stack web application to showcase your skills to employers.', duration: '3 Months' },
      { id: 'swe-r-4', title: 'Contribute to Open Source', description: 'Gain real-world experience by collaborating on a project.', duration: 'Ongoing' },
      { id: 'swe-r-5', title: 'Prepare for Technical Interviews', description: 'Practice coding challenges, system design, and behavioral questions.', duration: '2 Months' },
      { id: 'swe-r-6', title: 'Land an Internship/First Job', description: 'Apply your skills in a professional environment and launch your career.', duration: 'Goal' },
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
        { id: 'ux-t-1', title: 'Completed a Certification in HCI', description: 'Focused on human-computer interaction and user-centered design principles.', duration: '2019' },
        { id: 'ux-t-2', title: 'Internship at a Design Agency', description: 'Worked on wireframes and user research for various client projects.', duration: '6 Months' },
        { id: 'ux-t-3', title: 'First Role as a UI/UX Designer', description: 'Joined CreativeMinds, focusing on their primary mobile application.', duration: '2020-2022' },
        { id: 'ux-t-4', title: 'Promoted to Lead Product Designer', description: 'Now I lead the design vision for new features and mentor junior designers.', duration: '2022-Present' },
    ],
    roadmap: [
      { id: 'ux-r-1', title: 'Learn Design Principles', description: 'Study typography, color theory, layout, and visual hierarchy.', duration: '2 Months' },
      { id: 'ux-r-2', title: 'Master Design Tools', description: 'Become proficient in industry-standard software like Figma or Sketch.', duration: '3 Months' },
      { id: 'ux-r-3', title: 'Understand User Research', description: 'Learn to conduct interviews, create user personas, and map user journeys.', duration: '2 Months' },
      { id: 'ux-r-4', title: 'Create a UX Case Study', description: 'Document your end-to-end design process for a sample project.', duration: '3.5 Months' },
      { id: 'ux-r-5', title: 'Build a Design Portfolio', description: 'Showcase 3-5 of your best and most well-documented projects.', duration: '2 Months' },
      { id: 'ux-r-6', title: 'Network with Designers', description: 'Attend meetups, join online communities, and connect with professionals.', duration: 'Ongoing' },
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
        { id: 'ds-t-1', title: 'Masters in Statistics', description: 'Deepened my understanding of statistical modeling and probability theory.', duration: '2017' },
        { id: 'ds-t-2', title: 'First Role as a Data Analyst', description: 'Started at a financial firm, cleaning and analyzing market data.', duration: '2017-2019' },
        { id: 'ds-t-3', title: 'Became a Data Scientist', description: 'Joined DataDriven Inc. to build predictive machine learning models.', duration: '2019-2023' },
        { id: 'ds-t-4', title: 'Advanced to Principal Data Scientist', description: 'Leading research on new modeling techniques and mentoring the team.', duration: '2023-Present' },
    ],
    roadmap: [
      { id: 'ds-r-1', title: 'Strengthen Math & Statistics', description: 'Review linear algebra, calculus, and probability concepts.', duration: '3 Months' },
      { id: 'ds-r-2', title: 'Learn Python for Data Science', description: 'Master libraries like Pandas, NumPy, Scikit-learn, and Matplotlib.', duration: '4 months' },
      { id: 'ds-r-3', title: 'Study Machine Learning Concepts', description: 'Understand various algorithms, their use cases, and their limitations.', duration: '4 Months' },
      { id: 'ds-r-4', title: 'Complete a Kaggle Competition', description: 'Apply your skills to a real-world dataset and learn from others.', duration: '2 Months' },
      { id: 'ds-r-5', title: 'Build an End-to-End ML Project', description: 'From data collection and cleaning to model deployment and monitoring.', duration: '3 Months' },
      { id: 'ds-r-6', title: 'Develop Business Acumen', description: 'Learn how to translate data insights into actionable business value.', duration: 'Ongoing' },
    ],
  },
];

export const meetups = [
    { id: '1', title: 'Bangalore Frontend Meetup', date: 'Oct 26, 2024', location: 'Virtual', topic: 'State of React 2024' },
    { id: '2', title: 'Pune UX Circle', date: 'Nov 5, 2024', location: 'InnovateHub, Pune', topic: 'Designing for Accessibility' },
    { id: '3', title: 'Hyderabad Data Conf', date: 'Nov 12, 2024', location: 'Tech Park, Hyderabad', topic: 'Trends in Big Data' },
]

export const getCareerById = (id: string) => careers.find(c => c.id === id);
