import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AiChatAdminController } from "./ai-chat.controller";
import { AiChatService } from "./ai-chat.service";
import { AiChatController } from "./ai-chat.controller";
import { AiChatHistory } from "src/entities/ai-chat-history.entity";
import { AiTokenUsage } from "src/entities/ai-token-usage.entity";

@Module({
    imports: [
        TypeOrmModule.forFeature([
            AiChatHistory,
            AiTokenUsage,
        ]),
    ],
    controllers: [AiChatAdminController, AiChatController],
    providers: [AiChatService],
    exports: [AiChatService]
})
export class AiChatModule {}