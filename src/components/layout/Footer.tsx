import { Link } from 'react-router-dom';
import {
  Ticket,
  Github,
  Twitter,
  Instagram,
  Youtube,
  Mail,
} from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-card-app">
      <div className="max-w-8xl mx-auto px-4 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <Link to="/" className="flex items-center gap-2 font-extrabold text-lg">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-accent/10 text-accent">
              <Ticket className="w-5 h-5" />
            </span>
            <span>
              <span className="text-accent">Cine</span>Book
            </span>
          </Link>
          <p className="mt-3 text-sm text-muted-app max-w-xs">
            Event-driven seat booking for the modern multiplex. Built on a
            RabbitMQ-powered TTL locking architecture.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold mb-3">Discover</h4>
          <ul className="space-y-2 text-sm text-muted-app">
            <li><Link to="/movies" className="hover:text-app">All Movies</Link></li>
            <li><Link to="/movies?filter=now" className="hover:text-app">Now Showing</Link></li>
            <li><Link to="/movies?filter=coming" className="hover:text-app">Coming Soon</Link></li>
            <li><Link to="/my-bookings" className="hover:text-app">My Bookings</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold mb-3">Company</h4>
          <ul className="space-y-2 text-sm text-muted-app">
            <li><a href="#" className="hover:text-app">About</a></li>
            <li><a href="#" className="hover:text-app">Contact</a></li>
            <li><a href="#" className="hover:text-app">Terms of Service</a></li>
            <li><a href="#" className="hover:text-app">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-app">Help Center</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold mb-3">Connect</h4>
          <div className="flex gap-2">
            {[
              { Icon: Twitter, label: 'Twitter' },
              { Icon: Instagram, label: 'Instagram' },
              { Icon: Youtube, label: 'YouTube' },
              { Icon: Github, label: 'GitHub' },
              { Icon: Mail, label: 'Email' },
            ].map(({ Icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="w-10 h-10 inline-flex items-center justify-center rounded-xl bg-app border border-line text-muted-app hover:text-accent hover:border-accent"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-app">
            Built for B.Tech thesis · Event-driven architecture demo.
          </p>
        </div>
      </div>
      <div className="h-1 bg-gradient-to-r from-accent via-violet-500 to-emerald-500" />
      <div className="max-w-8xl mx-auto px-4 lg:px-8 py-4 text-xs text-muted-app flex justify-between flex-col md:flex-row gap-2">
        <span>© {new Date().getFullYear()} CineBook. All rights reserved.</span>
        <span>Made with ❤ for cinephiles.</span>
      </div>
    </footer>
  );
}
