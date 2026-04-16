const mongoose = require('mongoose');

const policySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  devices: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Restrictions de temps d'écran
  screenTime: {
    dailyLimit: {
      type: Number,
      default: 480,
      min: 0,
      max: 1440
    },
    bedtime: {
      enabled: {
        type: Boolean,
        default: true
      },
      startTime: {
        type: String,
        default: '22:00'
      },
      endTime: {
        type: String,
        default: '07:00'
      }
    },
    schoolHours: {
      enabled: {
        type: Boolean,
        default: true
      },
      days: {
        type: [Number],
        default: [1, 2, 3, 4, 5]
      },
      startTime: {
        type: String,
        default: '08:00'
      },
      endTime: {
        type: String,
        default: '17:00'
      }
    },
    breaks: {
      enabled: {
        type: Boolean,
        default: true
      },
      workDuration: {
        type: Number,
        default: 60
      },
      breakDuration: {
        type: Number,
        default: 10
      }
    }
  },
  
  // Filtrage de contenu
  contentFilter: {
    enabled: {
      type: Boolean,
      default: true
    },
    categories: {
      adult: {
        type: Boolean,
        default: true
      },
      gambling: {
        type: Boolean,
        default: true
      },
      violence: {
        type: Boolean,
        default: true
      },
      drugs: {
        type: Boolean,
        default: true
      },
      weapons: {
        type: Boolean,
        default: true
      },
      hateSpeech: {
        type: Boolean,
        default: true
      },
      socialMedia: {
        type: Boolean,
        default: false
      },
      gaming: {
        type: Boolean,
        default: false
      },
      streaming: {
        type: Boolean,
        default: false
      }
    },
    customBlocklist: [String],
    customAllowlist: [String],
    safeSearch: {
      type: Boolean,
      default: true
    }
  },
  
  // Restrictions d'applications
  appRestrictions: {
    mode: {
      type: String,
      enum: ['allowlist', 'blocklist', 'rating'],
      default: 'blocklist'
    },
    blockedApps: [String],
    allowedApps: [String],
    maxAgeRating: {
      type: String,
      enum: ['3+', '4+', '9+', '12+', '16+', '17+', '18+'],
      default: '12+'
    },
    inAppPurchases: {
      type: Boolean,
      default: false
    },
    appInstallation: {
      requireApproval: {
        type: Boolean,
        default: true
      }
    }
  },
  
  // Contrôle des communications
  communication: {
    contacts: {
      allowUnknown: {
        type: Boolean,
        default: false
      },
      maxContacts: {
        type: Number,
        default: 100
      },
      approvedContacts: [String],
      blockedContacts: [String]
    },
    messaging: {
      enabled: {
        type: Boolean,
        default: true
      },
      monitoring: {
        type: Boolean,
        default: true
      },
      keywords: {
        enabled: {
          type: Boolean,
          default: true
        },
        alertWords: [String]
      }
    },
    calls: {
      enabled: {
        type: Boolean,
        default: true
      },
      allowUnknown: {
        type: Boolean,
        default: false
      },
      recordCalls: {
        type: Boolean,
        default: false
      }
    }
  },
  
  // Géolocalisation et géofencing
  location: {
    tracking: {
      enabled: {
        type: Boolean,
        default: true
      },
      interval: {
        type: Number,
        default: 300
      }
    },
    geofences: {
      enabled: {
        type: Boolean,
        default: true
      },
      alertOnExit: {
        type: Boolean,
        default: true
      },
      alertOnEntry: {
        type: Boolean,
        default: false
      }
    },
    speedAlert: {
      enabled: {
        type: Boolean,
        default: true
      },
      maxSpeed: {
        type: Number,
        default: 50
      }
    }
  },
  
  // Alertes intelligentes
  alerts: {
    cyberbullying: {
      type: Boolean,
      default: true
    },
    inappropriateContent: {
      type: Boolean,
      default: true
    },
    excessiveScreenTime: {
      type: Boolean,
      default: true
    },
    suspiciousContacts: {
      type: Boolean,
      default: true
    },
    locationAnomalies: {
      type: Boolean,
      default: true
    },
    nightActivity: {
      type: Boolean,
      default: true
    },
    stressDetection: {
      type: Boolean,
      default: true
    }
  },
  
  // Mode étude
  studyMode: {
    enabled: {
      type: Boolean,
      default: false
    },
    schedule: {
      days: [Number],
      startTime: String,
      endTime: String
    },
    allowedApps: {
      type: [String],
      default: []
    },
    blockNotifications: {
      type: Boolean,
      default: true
    }
  },
  
  // Récompenses et gamification
  rewards: {
    enabled: {
      type: Boolean,
      default: true
    },
    screenTimeBonus: {
      type: Number,
      default: 15
    },
    achievements: {
      type: Boolean,
      default: true
    }
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index
policySchema.index({ user: 1, isActive: 1 });
policySchema.index({ devices: 1 });

// Hook pré-save
policySchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Méthodes utilitaires
policySchema.methods.isBedtime = function() {
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();
  
  const [startHour, startMin] = this.screenTime.bedtime.startTime.split(':').map(Number);
  const [endHour, endMin] = this.screenTime.bedtime.endTime.split(':').map(Number);
  
  const startTime = startHour * 60 + startMin;
  const endTime = endHour * 60 + endMin;
  
  if (this.screenTime.bedtime.enabled) {
    if (startTime > endTime) {
      return currentTime >= startTime || currentTime < endTime;
    }
    return currentTime >= startTime && currentTime < endTime;
  }
  return false;
};

policySchema.methods.isSchoolHours = function() {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const currentTime = now.getHours() * 60 + now.getMinutes();
  
  if (this.screenTime.schoolHours.enabled && 
      this.screenTime.schoolHours.days.includes(dayOfWeek)) {
    
    const [startHour, startMin] = this.screenTime.schoolHours.startTime.split(':').map(Number);
    const [endHour, endMin] = this.screenTime.schoolHours.endTime.split(':').map(Number);
    
    const startTime = startHour * 60 + startMin;
    const endTime = endHour * 60 + endMin;
    
    return currentTime >= startTime && currentTime < endTime;
  }
  return false;
};

module.exports = mongoose.model('Policy', policySchema);
