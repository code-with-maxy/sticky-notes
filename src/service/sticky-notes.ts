export interface Note {
  id: string;
  name: string;
  content: string;
  link: string;
  img: string;
}

export const notes_json: Note[] = [
  {
    id: "java",
    name: "Java",
    content: "From basic to expert",
    link: "https://www.w3schools.com/java/",
    img: "https://th.bing.com/th/id/OIP.vK0JHzKYPBaEEzLuBbxJiAHaEK?w=292&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
  },
  {
    id: "javascript",
    name: "JavaScript",
    content: "From basic to expert",
    link: "https://javascript.info/",
    img: "https://www.squash.io/wp-content/uploads/2023/11/javascript-series.jpg",
  },
  {
    id: "react-js",
    name: "React.JS",
    content: "From basic to expert",
    link: "https://react.dev/reference/react/hooks",
    img: "https://wallpaperaccess.com/full/3949087.jpg",
  },
];
