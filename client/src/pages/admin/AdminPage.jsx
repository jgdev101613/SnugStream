import { Activity, MessageSquare, ShieldCheck } from 'lucide-react';
import { Sec } from '../../components/ui/Controls';
import { Page } from '../../components/ui/Page';
import { ActivityLog } from './ActivityLog';
import { AdminRequests } from './AdminRequests';
import { DatabaseSection } from './DatabaseSection';
import { LibrariesSection } from './LibrariesSection';
import { SeasonalSection } from './SeasonalSection';
import { TranscodingSection } from './TranscodingSection';
import { UsersSection } from './UsersSection';
import { WebConfigSection } from './WebConfigSection';

/**
 * Admin page: only a layout. Each section is its own component in this folder (own state, own API calls).
 * To add an admin feature: create <Name>Section.jsx here and add it to the list below.
 * The server enforces admin-only access (server/src/routes/admin/index.js), the nav item is just a convenience.
 */
export function AdminPage() {
  return (
    <Page t="Admin" sub="Everything about your server in one place." Ic={ShieldCheck} w="max-w-5xl">
      <div className="grid gap-4">
        <WebConfigSection />
        <SeasonalSection />
        <TranscodingSection />
        <LibrariesSection />
        <UsersSection />
        <Sec t="Requests" d="Approve, decline and mark as uploaded (loads 10 at a time)" Ic={MessageSquare}><AdminRequests /></Sec>
        <Sec t="Activity log" d="Logins, playback, parties and admin actions" Ic={Activity} open><ActivityLog /></Sec>
        <DatabaseSection />
      </div>
    </Page>
  );
}
