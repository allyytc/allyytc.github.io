/** The About page: the writing in one column, and two facts under the photograph. The sentences are the owner's own, out of `about` in profile.ts, which stays whole and is what the text portfolio shows;
 *  scripts/static_portfolio.ts stops the build if a line here is not in it. What is missing here (role, degree, school) is said once, on the card beside it. */
export const aboutPage = {
  hello: "Hi, I'm Ally!",
  text: [
    "I'm interested in the entire process of bringing an idea to life, from understanding what people need to designing, building, and refining the experience. I find myself constantly noticing little details in everyday products and thinking about how I would improve them.",
    'My curiosity has led me to explore everything from game development, animation, and 3D modeling to artificial intelligence, web development, and graphic design. I enjoy experimenting across different mediums and learning new tools to bring my ideas to life.',
    "Outside the classroom, you'll often find me competing at hackathons, leading student organizations, or traveling to meet new people and gain different perspectives.",
  ],
  facts: [
    { label: 'Looking for', value: 'Internship opportunities in product management, product design, UI/UX design, front-end development, and software engineering' },
    { label: 'Interests', value: 'Human-computer interaction, product development, and emerging technologies' },
  ],
} as const
