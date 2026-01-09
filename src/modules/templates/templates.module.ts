import { Module } from '@nestjs/common';
import { TemplatesController } from './templates.controller';
import { TemplatesService } from './templates.service';
import { WhatsappModule } from '../whatsapp/whatsapp.module';
import { WebsocketModule } from '../websocket/websocket.module';

@Module({
  imports: [WhatsappModule, WebsocketModule],
  controllers: [TemplatesController],
  providers: [TemplatesService],
  exports: [TemplatesService],
})
export class TemplatesModule {}
