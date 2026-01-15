
import React from 'react';
import { 
  Moon, 
  Baby, 
  Coffee, 
  Heart, 
  Wind, 
  Sparkles, 
  CloudMoon, 
  Sun 
} from 'lucide-react';

export const COLORS = {
  background: '#0E1510',
  card: '#1A241D',
  accent: '#2ECC71',
  text: '#FFFFFF',
  subtext: '#94A3B8',
  secondaryCard: '#151E18',
  highlight: '#2ECC71'
};

export const TIPS = [
  "Prep bottles or supplies before sleep to save precious minutes at 2 AM.",
  "Keep lights dim and voices low to help baby (and you) stay in sleep mode.",
  "White noise can help extend sleep cycles by masking sudden household sounds.",
  "Agree in advance who gets up first for the first cry.",
  "Protect each other's sleep as if it were your own.",
  "Take a slow breath before entering the nursery; your calm is contagious."
];

export const AFFIRMATIONS = [
  "We are a team, and we are doing our best.",
  "This phase is temporary; our bond is forever.",
  "Rest is productive. Taking care of myself helps me care for my family.",
  "Grace over perfection, every single night.",
  "We are exactly the parents our baby needs."
];

export const KINDNESS_PROMPTS = [
  "Refill your partner's water bottle before you go to bed.",
  "Leave a sticky note on the bathroom mirror for them to find in the morning.",
  "Whisper 'you're doing great' during a handover.",
  "Charge their phone or move their book closer to their side of the bed."
];

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const ICON_MAP = {
  feeding: <Baby size={20} className="text-[#2ECC71]" />,
  soothing: <Wind size={20} className="text-[#94A3B8]" />,
  rest: <Moon size={20} className="text-[#2ECC71]" />,
  morning: <Sun size={20} className="text-[#2ECC71]" />,
  team: <Heart size={20} className="text-[#2ECC71]" />
};
