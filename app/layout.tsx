import { Metadata } from 'next';
import Header from "./components/header/pages";
import { Providers } from "./providers";
import "./site.css";

export const metadata: Metadata = {
  title: 'Smarter Tasks - Role-Based Task Management',
  description: 'Manage pending & completed tasks with role-based dashboards for Admin, Project Manager, and Developer. Track projects and collaborate efficiently.',
  keywords: ['task management', 'project management', 'dashboard', 'team collaboration'],
  openGraph: {
    title: 'Smarter Tasks',
    description: 'Role-based task management platform for teams',
    type: 'website',
  },
};

interface RootLayoutProps {
  children: React.ReactNode;
}

const RootLayout = ({ children }: RootLayoutProps) => {
  return (
    <html lang="en">
      <body>
        <Providers>
          <div className="site">
            <Header showSignUp={false} />
            <main className="site-main">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
};

export default RootLayout;





