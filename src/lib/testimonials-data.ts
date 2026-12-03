export type Testimonial = {
  id: string;
  name: string;
  role: string;
  quote: string;
  location: string;
  rating: number;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "1",
    name: "Ahmed M.",
    role: "Intermediate Student",
    quote: "The live classes with Teacher Ciise completely changed how I speak English. Speaking every session in a small group gave me real confidence.",
    location: "Hargeisa, Somaliland",
    rating: 5,
  },
  {
    id: "2",
    name: "Fatima K.",
    role: "IELTS Student",
    quote: "Getting personal feedback during live sessions helped me improve my speaking score and structure my answers properly.",
    location: "Mogadishu",
    rating: 5,
  },
  {
    id: "3",
    name: "Mohamed H.",
    role: "Business English Learner",
    quote: "The professional English classes helped me communicate much better in international meetings. Highly recommended!",
    location: "Nairobi, Kenya",
    rating: 5,
  },
];
