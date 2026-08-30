import type { Metadata } from 'next';
import { BlogListPage } from './blog-list';

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Stay informed with the latest real estate news, market insights, and property buying guides for Rwanda.',
  openGraph: {
    title: 'Blog | Rwanda Digital Property Marketplace',
    description:
      'Stay informed with the latest real estate news, market insights, and property buying guides for Rwanda.',
  },
};

export default function Page() {
  return <BlogListPage />;
}
