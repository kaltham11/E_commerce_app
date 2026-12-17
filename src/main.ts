import { bootstrapApplication } from '@angular/platform-browser';
import { register } from 'swiper/element/bundle';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

// registers <swiper-container> / <swiper-slide> web components
register();

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));
