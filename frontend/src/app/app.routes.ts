import { Routes } from '@angular/router';

import { Home } from './pages/home/home'
import { EventRequest } from './pages/event-request/event-request'
import { MyEvents } from './pages/my-events/my-events';
import { ClubEvents } from './pages/club-events/club-events';
import { Calendar } from './pages/calendar/calendar';

export const routes: Routes = [
    {
        path: '',
        component: Home
    },
    {
        path: 'request-event',
        component: EventRequest
    },
    {
        path: 'my-events',
        component: MyEvents
    },
    {
        path: 'club-events',
        component: ClubEvents
    },
    {
        path: 'calendar',
        component: Calendar
    }
];
