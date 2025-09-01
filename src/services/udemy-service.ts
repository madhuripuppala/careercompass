
// This is a mock service to simulate calls to the Udemy API.
// In a real application, you would replace this with actual HTTP requests
// to the Udemy API using your credentials.

export type Instructor = {
  _class: 'user';
  title: string;
  name: string;
  display_name: string;
  job_title: string;
  image_50x50: string;
  image_100x100: string;
  initials: string;
  url: string;
};

export type Course = {
  _class: 'course';
  id: number;
  title: string;
  url: string;
  is_paid: boolean;
  price: string;
  price_detail: null | object;
  price_serve_tracking_id: string;
  image_125_H: string;
  image_240x135: string;
  is_practice_test_course: boolean;
  image_480x270: string;
  published_title: string;
  tracking_id: string;
  locale: object;
  headline: string;
  visible_instructors: Instructor[];
};

const mockCourses: Course[] = [
  {
    _class: 'course',
    id: 1565838,
    title: 'The Complete 2024 Web Development Bootcamp',
    url: '/course/the-complete-web-development-bootcamp/',
    is_paid: true,
    price: '$84.99',
    price_detail: null,
    price_serve_tracking_id: '123',
    image_125_H: 'https://img-c.udemycdn.com/course/125_H/1565838_e54e_16.jpg',
    image_240x135: 'https://img-c.udemycdn.com/course/240x135/1565838_e54e_16.jpg',
    is_practice_test_course: false,
    image_480x270: 'https://img-c.udemycdn.com/course/480x270/1565838_e54e_16.jpg',
    published_title: 'the-complete-web-development-bootcamp',
    tracking_id: '456',
    locale: {},
    headline: 'Become a Full-Stack Web Developer with just one course. HTML, CSS, Javascript, Node, React, PostgreSQL, Web3 and DApps',
    visible_instructors: [
      {
        _class: 'user',
        title: 'Dr. Angela Yu',
        name: 'Angela',
        display_name: 'Dr. Angela Yu',
        job_title: 'Developer and Lead Instructor',
        image_50x50: 'https://img-c.udemycdn.com/user/50x50/31334738_a13c_3.jpg',
        image_100x100: 'https://img-c.udemycdn.com/user/100x100/31334738_a13c_3.jpg',
        initials: 'AY',
        url: '/user/angela-yu-9/',
      },
    ],
  },
  {
    _class: 'course',
    id: 625204,
    title: 'The Web Developer Bootcamp 2024',
    url: '/course/the-web-developer-bootcamp/',
    is_paid: true,
    price: '$99.99',
    price_detail: null,
    price_serve_tracking_id: '789',
    image_125_H: 'https://img-c.udemycdn.com/course/125_H/625204_014a_13.jpg',
    image_240x135: 'https://img-c.udemycdn.com/course/240x135/625204_014a_13.jpg',
    is_practice_test_course: false,
    image_480x270: 'https://img-c.udemycdn.com/course/480x270/625204_014a_13.jpg',
    published_title: 'the-web-developer-bootcamp',
    tracking_id: '101',
    locale: {},
    headline: 'COMPLETELY REDONE - The only course you need to learn web development - HTML, CSS, JS, Node, and More!',
    visible_instructors: [
      {
        _class: 'user',
        title: 'Colt Steele',
        name: 'Colt',
        display_name: 'Colt Steele',
        job_title: 'Developer and Bootcamp Instructor',
        image_50x50: 'https://img-c.udemycdn.com/user/50x50/4466306_6fd8_3.jpg',
        image_100x100: 'https://img-c.udemycdn.com/user/100x100/4466306_6fd8_3.jpg',
        initials: 'CS',
        url: '/user/coltsteele/',
      },
    ],
  },
   {
    _class: 'course',
    id: 950390,
    title: 'Machine Learning A-Z™: AI, Python & R',
    url: '/course/machinelearning/',
    is_paid: true,
    price: '$84.99',
    price_detail: null,
    price_serve_tracking_id: '202',
    image_125_H: 'https://img-c.udemycdn.com/course/125_H/950390_270f_3.jpg',
    image_240x135: 'https://img-c.udemycdn.com/course/240x135/950390_270f_3.jpg',
    is_practice_test_course: false,
    image_480x270: 'https://img-c.udemycdn.com/course/480x270/950390_270f_3.jpg',
    published_title: 'machinelearning',
    tracking_id: '303',
    locale: {},
    headline: 'Learn to create Machine Learning Algorithms in Python and R from two Data Science experts. Code templates included.',
    visible_instructors: [
       {
        _class: 'user',
        title: 'Kirill Eremenko',
        name: 'Kirill',
        display_name: 'Kirill Eremenko',
        job_title: 'Data Scientist',
        image_50x50: 'https://img-c.udemycdn.com/user/50x50/36979468_ebd4_3.jpg',
        image_100x100: 'https://img-c.udemycdn.com/user/100x100/36979468_ebd4_3.jpg',
        initials: 'KE',
        url: '/user/kirilleremenko/',
      },
    ],
  },
];


/**
 * Fetches courses from the Udemy API based on a search query.
 * THIS IS A MOCKED IMPLEMENTATION.
 *
 * @param query The search term for courses (e.g., 'React', 'Data Science').
 * @returns A promise that resolves to an array of course objects.
 */
export async function fetchUdemyCourses(query: string): Promise<Course[]> {
  console.log(`Mock fetch for Udemy courses with query: "${query}"`);

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // In a real app, you would make an authenticated fetch call here:
  /*
  const UDEMY_API_URL = 'https://www.udemy.com/api-2.0/courses/';
  const response = await fetch(`${UDEMY_API_URL}?search=${query}&page_size=2`, {
    headers: {
      'Authorization': `Basic ${btoa(`${process.env.UDEMY_CLIENT_ID}:${process.env.UDEMY_CLIENT_SECRET}`)}`,
      'Accept': 'application/json, text/plain, * / *',
    }
  });
  if (!response.ok) {
    throw new Error('Failed to fetch courses from Udemy API');
  }
  const data = await response.json();
  return data.results;
  */

  // For now, return a filtered list from our mock data
  const lowerCaseQuery = query.toLowerCase();
  const filteredCourses = mockCourses.filter(course => 
    course.title.toLowerCase().includes(lowerCaseQuery) ||
    course.headline.toLowerCase().includes(lowerCaseQuery) ||
    (lowerCaseQuery.includes('data') && course.id === 950390)
  );

  return filteredCourses.slice(0, 2);
}
