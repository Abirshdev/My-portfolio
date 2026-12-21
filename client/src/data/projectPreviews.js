import { repoSlug } from '../components/github/github.js';

const previews = {
  'abirshdev/shqms': {
    image: '/projects/hospital.webp', height: 430, caption: 'Hospital Queue sign-in and patient registration links',
  },
  'abirshdev/campuspcsystem': {
    image: '/projects/campus.webp', height: 615, caption: 'Campus PC home page with administrator login and device registration',
  },
  'abirshdev/smartgrocery': {
    image: '/projects/grocery.webp', height: 615, caption: 'SmartGrocery storefront with the shopping cart and category browser',
  },
};

export function previewFor(project) {
  return previews[repoSlug(project.github_url)?.toLowerCase()];
}
