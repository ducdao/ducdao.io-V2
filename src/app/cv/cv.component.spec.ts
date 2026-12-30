import { TestBed } from '@angular/core/testing';
import { CVComponent } from './cv.component';

describe('CVComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CVComponent]
    }).compileComponents();
  });

  it('should create and embed the Curriculum Vitae preview iframe', () => {
    const fixture = TestBed.createComponent(CVComponent);
    fixture.detectChanges();

    const iframe = fixture.nativeElement.querySelector('iframe') as HTMLIFrameElement;
    expect(iframe).toBeTruthy();
    expect(iframe.getAttribute('title')).toBe('Duc Dao Curriculum Vitae');
    expect(iframe.getAttribute('src')).toContain('drive.google.com/file/d/');
  });

  it('should provide Open Fullscreen and Download PDF action links with safe rel attributes', () => {
    const fixture = TestBed.createComponent(CVComponent);
    fixture.detectChanges();

    const links = Array.from(
      fixture.nativeElement.querySelectorAll('.cv-actions a')
    ) as HTMLAnchorElement[];
    expect(links.length).toBe(2);
    expect(links[0].textContent).toContain('Open Fullscreen');
    expect(links[1].textContent).toContain('Download PDF');
    for (const link of links) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    }
  });
});
