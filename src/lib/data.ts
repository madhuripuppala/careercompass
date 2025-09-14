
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
    image: 'https://picsum.photos/seed/software/600/400',
    profile: {
      name: 'Vikram Singh',
      title: 'Senior Software Engineer',
      company: 'InnovateTech',
      avatar: 'https://picsum.photos/seed/software/128/128',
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
    image: 'https://picsum.photos/seed/design/600/400',
    profile: {
      name: 'Ananya Joshi',
      title: 'Lead Product Designer',
      company: 'CreativeMinds',
      avatar: 'https://picsum.photos/seed/design/128/128',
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
    image: 'https://picsum.photos/seed/data/600/400',
    profile: {
      name: 'Aditya Mehta',
      title: 'Principal Data Scientist',
      company: 'DataDriven Inc.',
      avatar: 'https://picsum.photos/seed/data/128/128',
    },
    timeline: [
        { id: 'ds-t-1', title: 'Masters in Statistics', description: 'Deepened my understanding of statistical modeling and probability theory.', duration: '2017' },
        { id: 'ds-t-2', title: 'First Role as a Data Analyst', description: 'Started at a financial firm, cleaning and analyzing market data.', duration: '2017-2019' },
        { id: 'ds-t-3', title: 'Became a Data Scientist', description: 'Joined DataDriven Inc. to build predictive machine learning models.', duration: '2019-2023' },
        { id: 'ds-t-4', 'title': 'Advanced to Principal Data Scientist', description: 'Leading research on new modeling techniques and mentoring the team.', duration: '2023-Present' },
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
  {
    id: 'marketing-manager',
    title: 'Marketing Manager',
    field: 'Business',
    description: 'Develop and execute marketing strategies to drive brand growth. A creative and analytical role focused on reaching and engaging customers.',
    image: 'https://picsum.photos/seed/marketing/600/400',
    profile: {
      name: 'Priya Sharma',
      title: 'Head of Marketing',
      company: 'MarketLeap',
      avatar: 'https://picsum.photos/seed/marketing/128/128',
    },
    timeline: [
        { id: 'mm-t-1', title: 'MBA in Marketing', description: 'Specialized in brand management and digital marketing strategies.', duration: '2016' },
        { id: 'mm-t-2', title: 'Marketing Intern', description: 'Managed social media accounts and created content for a CPG brand.', duration: '2016-2017' },
        { id: 'mm-t-3', title: 'Digital Marketing Specialist', description: 'Ran PPC campaigns and SEO strategies for an e-commerce company.', duration: '2017-2020' },
        { id: 'mm-t-4', title: 'Became Marketing Manager at MarketLeap', description: 'Leading a team to develop integrated marketing campaigns across all channels.', duration: '2020-Present' },
    ],
    roadmap: [
      { id: 'mm-r-1', title: 'Understand Marketing Fundamentals', description: 'Learn the 4 Ps, SWOT analysis, and customer segmentation.', duration: '2 Months' },
      { id: 'mm-r-2', title: 'Master Digital Marketing Channels', description: 'Get hands-on with SEO, SEM, social media, and email marketing.', duration: '4 Months' },
      { id: 'mm-r-3', title: 'Learn Analytics Tools', description: 'Become proficient with Google Analytics and other tools to measure campaign success.', duration: '2-3 Months' },
      { id: 'mm-r-4', title: 'Run a Small Marketing Campaign', description: 'Create and manage a small, real-world campaign from start to finish.', duration: '3 Months' },
      { id: 'mm-r-5', title: 'Develop a Marketing Plan', description: 'Create a comprehensive marketing strategy for a fictional product or business.', duration: '2 Months' },
      { id: 'mm-r-6', title: 'Get a Marketing Certification', description: 'Earn a certification from Google or HubSpot to validate your skills.', duration: 'Ongoing' },
    ],
  },
  {
    id: 'graphic-designer',
    title: 'Graphic Designer',
    field: 'Creative',
    description: 'Create visual concepts to communicate ideas that inspire, inform, and captivate consumers. A role that blends art with communication.',
    image: 'https://picsum.photos/seed/graphic/600/400',
    profile: {
      name: 'Rohan Ali',
      title: 'Art Director',
      company: 'VisualWorks Studio',
      avatar: 'https://picsum.photos/seed/graphic/128/128',
    },
    timeline: [
        { id: 'gd-t-1', title: 'Degree in Fine Arts', description: 'Focused on visual theory, color, and composition.', duration: '2015' },
        { id: 'gd-t-2', title: 'Freelance Designer', description: 'Took on various projects for logos, brochures, and websites for small businesses.', duration: '2015-2018' },
        { id: 'gd-t-3', title: 'Junior Designer at VisualWorks', description: 'Joined a creative agency, working as part of a larger design team.', duration: '2018-2021' },
        { id: 'gd-t-4', title: 'Promoted to Art Director', description: 'Leading creative direction for major client campaigns and branding projects.', duration: '2021-Present' },
    ],
    roadmap: [
      { id: 'gd-r-1', title: 'Master the Design Basics', description: 'Deeply study typography, color theory, layout, and composition.', duration: '3 Months' },
      { id: 'gd-r-2', title: 'Become an Adobe Creative Suite Pro', description: 'Gain expert-level skills in Photoshop, Illustrator, and InDesign.', duration: '4-5 Months' },
      { id: 'gd-r-3', title: 'Develop a Personal Brand', description: 'Create your own unique visual style and brand identity.', duration: '2 months' },
      { id: 'gd-r-4', title: 'Build a Strong Portfolio', description: 'Curate 8-10 of your best and most diverse design projects.', duration: '3 Months' },
      { id: 'gd-r-5', title: 'Learn about Client Work', description: 'Understand how to take feedback, manage deadlines, and communicate with clients.', duration: '2 Months' },
      { id: 'gd-r-6', 'title': 'Do an Internship or Pro-Bono Work', description: 'Gain real-world experience by working with an agency or non-profit.', duration: 'Goal' },
    ],
  },
  {
    id: 'financial-analyst',
    title: 'Financial Analyst',
    field: 'Finance',
    description: 'Analyze financial data to help companies make smart investment decisions. A detail-oriented role for those who love numbers.',
    image: 'https://picsum.photos/seed/finance/600/400',
    profile: {
      name: 'Chen Wei',
      title: 'Senior Financial Analyst',
      company: 'Quantum Capital',
      avatar: 'https://picsum.photos/seed/finance/128/128',
    },
    timeline: [
        { id: 'fa-t-1', title: 'Bachelors in Finance', description: 'Graduated with honors, focusing on corporate finance.', duration: '2017' },
        { id: 'fa-t-2', title: 'Intern at a Bank', description: 'Assisted with financial modeling and market research.', duration: '2017-2018' },
        { id: 'fa-t-3', title: 'Junior Analyst at Quantum Capital', description: 'Built valuation models and analyzed industry trends.', duration: '2018-2021' },
        { id: 'fa-t-4', title: 'Promoted to Senior Analyst', description: 'Now I manage a portfolio of investments and mentor new analysts.', duration: '2021-Present' },
    ],
    roadmap: [
      { id: 'fa-r-1', title: 'Excel Mastery', description: 'Become an expert in advanced Excel functions, pivot tables, and macros.', duration: '3 Months' },
      { id: 'fa-r-2', title: 'Learn Financial Modeling', description: 'Study how to build Discounted Cash Flow (DCF) and other valuation models.', duration: '4 Months' },
      { id: 'fa-r-3', title: 'Study for a Certification (e.g., CFA Level 1)', description: 'Demonstrate your commitment and knowledge in the finance field.', duration: '6 Months' },
      { id: 'fa-r-4', title: 'Follow the Financial Markets', description: 'Stay updated on market news, economic indicators, and industry trends.', duration: 'Ongoing' },
      { id: 'fa-r-5', title: 'Network with Finance Professionals', description: 'Connect with alumni and other professionals in the industry.', duration: 'Ongoing' },
      { id: 'fa-r-6', title: 'Land an Internship in Finance', description: 'Gain practical experience at a bank, investment firm, or corporate finance department.', duration: 'Goal' },
    ],
  },
  {
    id: 'nurse-practitioner',
    title: 'Nurse Practitioner',
    field: 'Healthcare',
    description: 'Provide advanced patient care, diagnose illnesses, and prescribe medication. A rewarding career for those passionate about helping others.',
    image: 'https://picsum.photos/seed/healthcare/600/400',
    profile: {
      name: 'Isabella Rossi',
      title: 'Family Nurse Practitioner',
      company: 'City Health Clinic',
      avatar: 'https://picsum.photos/seed/healthcare/128/128',
    },
    timeline: [
        { id: 'np-t-1', title: 'Bachelor of Science in Nursing (BSN)', description: 'Completed my nursing degree and became a Registered Nurse (RN).', duration: '2015' },
        { id: 'np-t-2', title: 'Worked as an RN in a Hospital', description: 'Gained 3 years of hands-on patient care experience in a fast-paced environment.', duration: '2015-2018' },
        { id: 'np-t-3', title: 'Master of Science in Nursing (MSN)', description: 'Returned to school to become a Family Nurse Practitioner.', duration: '2018-2020' },
        { id: 'np-t-4', title: 'Joined City Health Clinic as an NP', description: 'Providing primary care to patients of all ages in a community setting.', duration: '2020-Present' },
    ],
    roadmap: [
      { id: 'np-r-1', title: 'Complete a BSN Program', description: 'Earn your Bachelor of Science in Nursing from an accredited university.', duration: '4 Years' },
      { id: 'np-r-2', title: 'Pass the NCLEX-RN Exam', description: 'Become a licensed Registered Nurse (RN).', duration: '3 Months Study' },
      { id: 'np-r-3', title: 'Gain Clinical Experience as an RN', description: 'Work for 1-3 years in a clinical setting to build a strong foundation.', duration: '1-3 Years' },
      { id: 'np-r-4', title: 'Get into a Nurse Practitioner Program', description: 'Apply and get accepted into a Master\'s (MSN) or Doctoral (DNP) program.', duration: 'Application Cycle' },
      { id: 'np-r-5', title: 'Complete your NP Program & Clinicals', description: 'Specialize in an area like family health, pediatrics, or acute care.', duration: '2-3 Years' },
      { id: 'np-r-6', title: 'Pass NP Board Certification Exam', description: 'Become a certified Nurse Practitioner and begin your advanced practice career.', duration: 'Goal' },
    ],
  },
];

export const getCareerById = (id: string) => careers.find(c => c.id === id);

    
