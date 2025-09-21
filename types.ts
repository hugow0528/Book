
export interface BookSection {
  id: string;
  text: string;
  image: string | null; // base64 string or null if not generated
  status: 'pending' | 'generating' | 'done' | 'error';
}

export interface Book {
  id: string;
  title: string;
  createdAt: string;
  sections: BookSection[];
}
