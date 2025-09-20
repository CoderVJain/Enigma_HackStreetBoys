import { cn } from '@/lib/utils';

export interface VoiceIndicatorProps {
  state: 'idle' | 'listening' | 'processing' | 'speaking' | 'error';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function VoiceIndicator({ state, size = 'md', className }: VoiceIndicatorProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6', 
    lg: 'w-8 h-8'
  };

  const barSize = {
    sm: 'w-0.5 h-2',
    md: 'w-1 h-3',
    lg: 'w-1.5 h-4'
  };

  const getStateColor = () => {
    switch (state) {
      case 'listening': return 'bg-green-500';
      case 'processing': return 'bg-yellow-500';
      case 'speaking': return 'bg-purple-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  };

  const getAnimation = () => {
    switch (state) {
      case 'listening': return 'animate-pulse';
      case 'processing': return 'animate-spin';
      case 'speaking': return 'animate-bounce';
      default: return '';
    }
  };

  if (state === 'listening') {
    return (
      <div className={cn('flex items-center justify-center gap-0.5', sizeClasses[size], className)}>
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className={cn(
              barSize[size],
              'bg-green-500 rounded-full',
              'animate-pulse'
            )}
            style={{
              animationDelay: `${i * 0.1}s`,
              animationDuration: '1s'
            }}
          />
        ))}
      </div>
    );
  }

  if (state === 'processing') {
    return (
      <div className={cn('relative', sizeClasses[size], className)}>
        <div className={cn(
          'absolute inset-0 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin'
        )} />
        <div className={cn(
          'absolute inset-1 border-2 border-yellow-300 border-b-transparent rounded-full animate-spin',
          'animation-direction: reverse'
        )} />
      </div>
    );
  }

  if (state === 'speaking') {
    return (
      <div className={cn('flex items-center justify-center gap-0.5', sizeClasses[size], className)}>
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className={cn(
              barSize[size],
              'bg-purple-500 rounded-full animate-bounce'
            )}
            style={{
              animationDelay: `${i * 0.15}s`,
              animationDuration: '0.8s'
            }}
          />
        ))}
      </div>
    );
  }

  // Default idle or error state
  return (
    <div className={cn(
      'rounded-full',
      sizeClasses[size],
      getStateColor(),
      getAnimation(),
      className
    )} />
  );
}

export interface WaveformVisualizerProps {
  isActive: boolean;
  audioLevel?: number;
  className?: string;
}

export function WaveformVisualizer({ isActive, audioLevel = 0.5, className }: WaveformVisualizerProps) {
  const bars = 20;
  
  return (
    <div className={cn('flex items-center justify-center gap-0.5 h-12', className)}>
      {[...Array(bars)].map((_, i) => {
        const height = isActive 
          ? Math.random() * 80 + 20 // Random height between 20-100%
          : 10 + (Math.sin((i / bars) * Math.PI) * 20); // Static sine wave
          
        return (
          <div
            key={i}
            className={cn(
              'w-1 rounded-full transition-all duration-100',
              isActive ? 'bg-green-400' : 'bg-gray-300'
            )}
            style={{
              height: `${height}%`,
              animationDelay: isActive ? `${i * 50}ms` : '0s'
            }}
          />
        );
      })}
    </div>
  );
}

export interface VoiceStatusBadgeProps {
  state: 'idle' | 'listening' | 'processing' | 'speaking' | 'error';
  language: 'en' | 'hi';
  className?: string;
}

export function VoiceStatusBadge({ state, language, className }: VoiceStatusBadgeProps) {
  const content = {
    en: {
      idle: 'Ready',
      listening: 'Listening...',
      processing: 'Processing...',
      speaking: 'Speaking...',
      error: 'Error'
    },
    hi: {
      idle: 'तैयार',
      listening: 'सुन रहे हैं...',
      processing: 'प्रोसेसिंग...',
      speaking: 'बोल रहे हैं...',
      error: 'एरर'
    }
  };

  const getVariant = () => {
    switch (state) {
      case 'listening': return 'bg-green-100 text-green-700 border-green-300';
      case 'processing': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'speaking': return 'bg-purple-100 text-purple-700 border-purple-300';
      case 'error': return 'bg-red-100 text-red-700 border-red-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  return (
    <div className={cn(
      'inline-flex items-center gap-2 px-3 py-1 rounded-full border text-sm font-medium',
      getVariant(),
      className
    )}>
      <VoiceIndicator state={state} size="sm" />
      {content[language][state]}
    </div>
  );
}

export interface AudioLevelMeterProps {
  level: number; // 0-1
  isActive: boolean;
  className?: string;
}

export function AudioLevelMeter({ level, isActive, className }: AudioLevelMeterProps) {
  const segments = 10;
  const activeSegments = Math.floor(level * segments);

  return (
    <div className={cn('flex items-center gap-0.5', className)}>
      {[...Array(segments)].map((_, i) => (
        <div
          key={i}
          className={cn(
            'w-1 h-4 rounded-full transition-colors',
            i < activeSegments && isActive
              ? i < segments * 0.6 
                ? 'bg-green-500' 
                : i < segments * 0.8 
                  ? 'bg-yellow-500' 
                  : 'bg-red-500'
              : 'bg-gray-200'
          )}
        />
      ))}
    </div>
  );
}

export interface CircularVoiceIndicatorProps {
  state: 'idle' | 'listening' | 'processing' | 'speaking' | 'error';
  size?: number;
  className?: string;
}

export function CircularVoiceIndicator({ state, size = 80, className }: CircularVoiceIndicatorProps) {
  const getColor = () => {
    switch (state) {
      case 'listening': return '#10b981'; // green-500
      case 'processing': return '#f59e0b'; // yellow-500
      case 'speaking': return '#8b5cf6'; // purple-500
      case 'error': return '#ef4444'; // red-500
      default: return '#6b7280'; // gray-500
    }
  };

  const getStrokeWidth = () => {
    switch (state) {
      case 'listening': return 8;
      case 'processing': return 6;
      case 'speaking': return 10;
      default: return 4;
    }
  };

  const radius = (size - getStrokeWidth()) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div 
      className={cn('relative', className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        className={cn(
          'transform -rotate-90',
          state === 'processing' && 'animate-spin'
        )}
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          className="text-gray-200"
        />
        
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth={getStrokeWidth()}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={
            state === 'idle' ? circumference : 
            state === 'listening' ? circumference * 0.25 : 
            state === 'processing' ? circumference * 0.6 : 
            state === 'speaking' ? circumference * 0.1 : 
            circumference * 0.9
          }
          className={cn(
            'transition-all duration-300',
            state === 'listening' && 'animate-pulse'
          )}
        />
      </svg>
      
      {/* Center indicator */}
      <div className="absolute inset-0 flex items-center justify-center">
        <VoiceIndicator state={state} size="md" />
      </div>
    </div>
  );
}