import { Component } from '@angular/core';
import { MultiStepFormComponent } from './multi-step-form/multi-step-form';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MultiStepFormComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
