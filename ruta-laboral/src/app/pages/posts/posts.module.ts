import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular/lazy';

import { PostsPageRoutingModule } from './posts-routing.module';

import { PostsPage } from './posts.page';

@NgModule({
  imports: [SharedModule, FormsModule, IonicModule, PostsPageRoutingModule],
  declarations: [PostsPage],
})
export class PostsPageModule {}
