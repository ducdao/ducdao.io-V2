import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-cv',
  standalone: true,
  imports: [MatButtonModule],
  templateUrl: './cv.component.html',
  styleUrls: ['./cv.component.css']
})
export class CVComponent {
  readonly previewUrl = 'https://drive.google.com/file/d/0B8nCs6tSnt3YdkhJMjBkV0NXdGc/preview';
  readonly viewUrl = 'https://drive.google.com/file/d/0B8nCs6tSnt3YdkhJMjBkV0NXdGc/view?usp=sharing';
  readonly downloadUrl = 'https://drive.google.com/uc?export=download&id=0B8nCs6tSnt3YdkhJMjBkV0NXdGc';
}
