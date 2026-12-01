import { Routes } from '@angular/router';

import { EventRequest } from './pages/event-request/event-request';
import { Clubs } from './pages/clubs/clubs';
import { Student } from './pages/student/student';
import { AddClub } from './pages/add-club/add-club';

export const routes: Routes = [
    {
        path: '',
        component: EventRequest
    },
    {
        path: 'clubs',
        component: Clubs
    },
    {
        path: 'student',
        component: Student
    },
    {
        path: 'add-club',
        component: AddClub
    },
];
