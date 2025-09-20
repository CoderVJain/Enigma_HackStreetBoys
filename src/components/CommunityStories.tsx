import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin } from "lucide-react";

interface CommunityStoriesProps {
  language: "en" | "hi";
}

export function CommunityStories({ language }: CommunityStoriesProps) {
  const content = {
    en: {
      title: "Success Stories from Your Community",
      subtitle: "Real people, real achievements",
      stories: [
        {
          name: "Priya Sharma",
          location: "Jaipur, Rajasthan",
          achievement: "Saved ₹25,000 in 6 months",
          story: "Started with small daily savings, now planning for my daughter's education.",
          avatar: "PS",
          level: "Gold Saver",
          timeframe: "6 months ago"
        },
        {
          name: "Ramesh Kumar",
          location: "Lucknow, UP", 
          achievement: "Built emergency fund of ₹50,000",
          story: "Festival season used to stress me financially. Now I'm prepared!",
          avatar: "RK",
          level: "Silver Saver",
          timeframe: "4 months ago"
        },
        {
          name: "Anjali Devi",
          location: "Patna, Bihar",
          achievement: "Started first SIP investment",
          story: "From zero knowledge to confident investor through step-by-step learning.",
          avatar: "AD",
          level: "Platinum Saver",
          timeframe: "2 months ago"
        }
      ]
    },
    hi: {
      title: "आपके समुदाय की सफलता की कहानियां",
      subtitle: "असली लोग, असली उपलब्धियां",
      stories: [
        {
          name: "प्रिया शर्मा",
          location: "जयपुर, राजस्थान",
          achievement: "6 महीने में ₹25,000 की बचत",
          story: "छोटी दैनिक बचत से शुरुआत की, अब बेटी की शिक्षा की योजना बना रही हूं।",
          avatar: "PS",
          level: "गोल्ड सेवर",
          timeframe: "6 महीने पहले"
        },
        {
          name: "रमेश कुमार",
          location: "लखनऊ, यूपी",
          achievement: "₹50,000 का आपातकालीन फंड बनाया",
          story: "त्यौहार का मौसम आर्थिक तनाव लाता था। अब मैं तैयार हूं!",
          avatar: "RK",
          level: "सिल्वर सेवर",
          timeframe: "4 महीने पहले"
        },
        {
          name: "अंजली देवी",
          location: "पटना, बिहार",
          achievement: "पहला SIP निवेश शुरू किया",
          story: "शून्य ज्ञान से चरणबद्ध सीखने के माध्यम से आत्मविश्वासी निवेशक बनी।",
          avatar: "AD",
          level: "प्लैटिनम सेवर",
          timeframe: "2 महीने पहले"
        }
      ]
    }
  };

  const t = content[language];

  return (
    <Card className="p-6 bg-gradient-card shadow-soft">
      <div className="mb-6">
        <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
          <Star className="w-5 h-5 text-accent" />
          {t.title}
        </h3>
        <p className="text-sm text-muted-foreground">{t.subtitle}</p>
      </div>

      <div className="space-y-4">
        {t.stories.map((story, index) => (
          <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
            <div className="flex items-start gap-3">
              <Avatar className="w-12 h-12">
                <AvatarImage src="" />
                <AvatarFallback className="bg-primary text-primary-foreground font-medium">
                  {story.avatar}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm">{story.name}</h4>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="w-3 h-3" />
                      {story.location}
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {story.level}
                  </Badge>
                </div>
                
                <div className="bg-secondary/10 p-3 rounded-md">
                  <p className="font-medium text-sm text-secondary mb-1">
                    {story.achievement}
                  </p>
                  <p className="text-xs text-muted-foreground italic">
                    "{story.story}"
                  </p>
                </div>
                
                <p className="text-xs text-muted-foreground">
                  {story.timeframe}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}