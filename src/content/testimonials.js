// Student video testimonials (Instagram reels) shown as round faces around the home page globe.
// To add one: put the reel ID (the part after /reel/ in the link) here, and a square face picture
// at public/media/testimonials/<ID>.webp (about 192 x 192 px).
export const testimonialReels = [
  'DEXJ4ZBBYPk',
  'DUvbsP0kdFP',
  'DVQ4e9igQMy',
  'DVqogpZDIFY',
  'Db-6ZBuhSvC',
  'DTxnF5Qj9dZ',
  'DPWYyMCkazi',
  'DEZaH5yylw0',
  'DZh0zipkqoL',
  'DO0AgTygIJo',
  'DQ9YHDTlHsI',
  'DU0jwyfCXkz',
  {
    id: 'DdT3iO0ihVb',
    face: '/media/testimonials/student-story-one.jpg',
    name: 'G-TEC Global Campus student',
  },
  {
    id: 'DdT3iO0ihVb',
    face: '/media/testimonials/student-story-two.jpg',
    name: 'G-TEC Global Campus student',
  },
]

export const instagramProfile = 'https://www.instagram.com/gtec_globalcampus/'
const reelId = (story) => typeof story === 'object' ? story.id : story
export const reelFace = (story) => typeof story === 'object' ? story.face : `/media/testimonials/${story}.webp`
export const reelName = (story) => typeof story === 'object' ? story.name : 'G-TEC Global Campus student'
export const reelUrl = (story) => `https://www.instagram.com/reel/${reelId(story)}/`
export const reelEmbedUrl = (story) => `https://www.instagram.com/reel/${reelId(story)}/embed/`
