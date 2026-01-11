"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmotionSession = exports.SessionStatus = void 0;
const typeorm_1 = require("typeorm");
const emotion_snapshot_entity_1 = require("./emotion-snapshot.entity");
const emotion_session_summary_entity_1 = require("./emotion-session-summary.entity");
var SessionStatus;
(function (SessionStatus) {
    SessionStatus["ACTIVE"] = "active";
    SessionStatus["COMPLETED"] = "completed";
    SessionStatus["ABANDONED"] = "abandoned";
    SessionStatus["ERROR"] = "error";
})(SessionStatus || (exports.SessionStatus = SessionStatus = {}));
let EmotionSession = class EmotionSession {
};
exports.EmotionSession = EmotionSession;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], EmotionSession.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', type: 'varchar', length: 36 }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], EmotionSession.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'exercise_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], EmotionSession.prototype, "exerciseId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: SessionStatus,
        default: SessionStatus.ACTIVE,
    }),
    __metadata("design:type", String)
], EmotionSession.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'started_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], EmotionSession.prototype, "startedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'ended_at', type: 'timestamp', nullable: true }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", Date)
], EmotionSession.prototype, "endedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'duration_seconds',
        type: 'int',
        unsigned: true,
        nullable: true,
        comment: 'Thời gian làm bài thực tế',
    }),
    __metadata("design:type", Number)
], EmotionSession.prototype, "durationSeconds", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'device_type',
        type: 'varchar',
        length: 50,
        nullable: true,
        comment: 'desktop/mobile/tablet',
    }),
    __metadata("design:type", String)
], EmotionSession.prototype, "deviceType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", String)
], EmotionSession.prototype, "browser", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'total_snapshots',
        type: 'int',
        unsigned: true,
        default: 0,
    }),
    __metadata("design:type", Number)
], EmotionSession.prototype, "totalSnapshots", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'last_snapshot_at',
        type: 'timestamp',
        nullable: true,
    }),
    __metadata("design:type", Date)
], EmotionSession.prototype, "lastSnapshotAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], EmotionSession.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], EmotionSession.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => emotion_snapshot_entity_1.EmotionSnapshot, (snapshot) => snapshot.session),
    __metadata("design:type", Array)
], EmotionSession.prototype, "snapshots", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => emotion_session_summary_entity_1.EmotionSessionSummary, (summary) => summary.session),
    __metadata("design:type", emotion_session_summary_entity_1.EmotionSessionSummary)
], EmotionSession.prototype, "summary", void 0);
exports.EmotionSession = EmotionSession = __decorate([
    (0, typeorm_1.Entity)('emotion_sessions'),
    (0, typeorm_1.Index)(['userId', 'exerciseId']),
    (0, typeorm_1.Index)(['userId', 'startedAt']),
    (0, typeorm_1.Index)(['status', 'startedAt'])
], EmotionSession);
//# sourceMappingURL=emotion-session.entity.js.map