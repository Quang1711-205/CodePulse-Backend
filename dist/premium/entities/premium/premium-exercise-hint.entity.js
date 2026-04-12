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
exports.PremiumExerciseHint = void 0;
const typeorm_1 = require("typeorm");
const premium_exercise_entity_1 = require("./premium-exercise.entity");
let PremiumExerciseHint = class PremiumExerciseHint {
};
exports.PremiumExerciseHint = PremiumExerciseHint;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], PremiumExerciseHint.prototype, "hint_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], PremiumExerciseHint.prototype, "exercise_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], PremiumExerciseHint.prototype, "hint_text", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 1 }),
    __metadata("design:type", Number)
], PremiumExerciseHint.prototype, "hint_cost", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 1 }),
    __metadata("design:type", Number)
], PremiumExerciseHint.prototype, "display_order", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => premium_exercise_entity_1.PremiumExercise, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'exercise_id' }),
    __metadata("design:type", premium_exercise_entity_1.PremiumExercise)
], PremiumExerciseHint.prototype, "exercise", void 0);
exports.PremiumExerciseHint = PremiumExerciseHint = __decorate([
    (0, typeorm_1.Entity)('exercise_hints')
], PremiumExerciseHint);
//# sourceMappingURL=premium-exercise-hint.entity.js.map