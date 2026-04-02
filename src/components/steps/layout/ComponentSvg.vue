<template>
  <g>
    <!-- Solar Panel -->
    <template v-if="type === 'solar-panel'">
      <!-- Panel body -->
      <rect :width="w" :height="h" rx="4" :fill="color" fill-opacity="0.08" :stroke="color" stroke-width="1.2" />
      <!-- Panel grid - vertical lines -->
      <line :x1="w * 0.33" :y1="h * 0.12" :x2="w * 0.33" :y2="h * 0.88" :stroke="color" stroke-width="0.8" opacity="0.5" />
      <line :x1="w * 0.5" :y1="h * 0.12" :x2="w * 0.5" :y2="h * 0.88" :stroke="color" stroke-width="0.8" opacity="0.5" />
      <line :x1="w * 0.67" :y1="h * 0.12" :x2="w * 0.67" :y2="h * 0.88" :stroke="color" stroke-width="0.8" opacity="0.5" />
      <!-- Panel grid - horizontal lines -->
      <line :x1="w * 0.08" :y1="h * 0.33" :x2="w * 0.92" :y2="h * 0.33" :stroke="color" stroke-width="0.8" opacity="0.5" />
      <line :x1="w * 0.08" :y1="h * 0.5" :x2="w * 0.92" :y2="h * 0.5" :stroke="color" stroke-width="0.8" opacity="0.5" />
      <line :x1="w * 0.08" :y1="h * 0.67" :x2="w * 0.92" :y2="h * 0.67" :stroke="color" stroke-width="0.8" opacity="0.5" />
      <!-- Inner panel border -->
      <rect :x="w * 0.08" :y="h * 0.12" :width="w * 0.84" :height="h * 0.76" rx="2" fill="none" :stroke="color" stroke-width="1" opacity="0.6" />
      <!-- Sun rays (top-left corner) -->
      <circle :cx="w * 0.15" :cy="h * 0.18" r="4" :fill="color" opacity="0.7" />
      <line :x1="w * 0.15" :y1="h * 0.18 - 7" :x2="w * 0.15" :y2="h * 0.18 - 4" :stroke="color" stroke-width="1.2" opacity="0.6" />
      <line :x1="w * 0.15 + 5" :y1="h * 0.18 - 5" :x2="w * 0.15 + 3" :y2="h * 0.18 - 3" :stroke="color" stroke-width="1.2" opacity="0.6" />
      <line :x1="w * 0.15 + 7" :y1="h * 0.18" :x2="w * 0.15 + 4" :y2="h * 0.18" :stroke="color" stroke-width="1.2" opacity="0.6" />
    </template>

    <!-- Charge Controller -->
    <template v-else-if="type === 'charge-controller'">
      <rect :width="w" :height="h" rx="6" :fill="color" fill-opacity="0.08" :stroke="color" stroke-width="1.2" />
      <!-- Display screen -->
      <rect :x="w * 0.2" :y="h * 0.12" :width="w * 0.6" :height="h * 0.35" rx="3" fill="none" :stroke="color" stroke-width="1" opacity="0.7" />
      <!-- LED indicators -->
      <circle :cx="w * 0.3" :cy="h * 0.25" r="2.5" :fill="color" opacity="0.8" />
      <circle :cx="w * 0.5" :cy="h * 0.25" r="2.5" fill="#4CAF50" opacity="0.7" />
      <circle :cx="w * 0.7" :cy="h * 0.25" r="2.5" :fill="color" opacity="0.5" />
      <!-- Bar graph display -->
      <rect :x="w * 0.28" :y="h * 0.32" :width="w * 0.08" :height="h * 0.1" :fill="color" opacity="0.4" />
      <rect :x="w * 0.38" :y="h * 0.29" :width="w * 0.08" :height="h * 0.13" :fill="color" opacity="0.5" />
      <rect :x="w * 0.48" :y="h * 0.26" :width="w * 0.08" :height="h * 0.16" :fill="color" opacity="0.6" />
      <rect :x="w * 0.58" :y="h * 0.23" :width="w * 0.08" :height="h * 0.19" :fill="color" opacity="0.7" />
      <!-- DC symbol -->
      <text :x="w * 0.5" :y="h * 0.68" text-anchor="middle" :font-size="Math.min(w, h) * 0.1" font-weight="bold" :fill="color" opacity="0.6">DC</text>
      <!-- Heat sink lines at bottom -->
      <line :x1="w * 0.2" :y1="h * 0.82" :x2="w * 0.2" :y2="h * 0.92" :stroke="color" stroke-width="0.8" opacity="0.4" />
      <line :x1="w * 0.35" :y1="h * 0.82" :x2="w * 0.35" :y2="h * 0.92" :stroke="color" stroke-width="0.8" opacity="0.4" />
      <line :x1="w * 0.5" :y1="h * 0.82" :x2="w * 0.5" :y2="h * 0.92" :stroke="color" stroke-width="0.8" opacity="0.4" />
      <line :x1="w * 0.65" :y1="h * 0.82" :x2="w * 0.65" :y2="h * 0.92" :stroke="color" stroke-width="0.8" opacity="0.4" />
      <line :x1="w * 0.8" :y1="h * 0.82" :x2="w * 0.8" :y2="h * 0.92" :stroke="color" stroke-width="0.8" opacity="0.4" />
    </template>

    <!-- Combiner Box -->
    <template v-else-if="type === 'combiner-box'">
      <rect :width="w" :height="h" rx="4" :fill="color" fill-opacity="0.08" :stroke="color" stroke-width="1.2" />
      <!-- Inner box -->
      <rect :x="w * 0.12" :y="h * 0.1" :width="w * 0.76" :height="h * 0.8" rx="3" fill="none" :stroke="color" stroke-width="0.8" opacity="0.5" />
      <!-- Input terminal blocks (left side) -->
      <rect :x="w * 0.08" :y="h * 0.18" :width="w * 0.12" :height="h * 0.08" :fill="color" opacity="0.6" rx="1" />
      <rect :x="w * 0.08" :y="h * 0.32" :width="w * 0.12" :height="h * 0.08" :fill="color" opacity="0.6" rx="1" />
      <rect :x="w * 0.08" :y="h * 0.46" :width="w * 0.12" :height="h * 0.08" :fill="color" opacity="0.6" rx="1" />
      <rect :x="w * 0.08" :y="h * 0.6" :width="w * 0.12" :height="h * 0.08" :fill="color" opacity="0.6" rx="1" />
      <!-- Bus bar (vertical center line) -->
      <line :x1="w * 0.5" :y1="h * 0.15" :x2="w * 0.5" :y2="h * 0.85" :stroke="color" stroke-width="2" opacity="0.5" />
      <!-- Connection lines from terminals to bus -->
      <line :x1="w * 0.2" :y1="h * 0.22" :x2="w * 0.5" :y2="h * 0.22" :stroke="color" stroke-width="0.8" opacity="0.4" />
      <line :x1="w * 0.2" :y1="h * 0.36" :x2="w * 0.5" :y2="h * 0.36" :stroke="color" stroke-width="0.8" opacity="0.4" />
      <line :x1="w * 0.2" :y1="h * 0.5" :x2="w * 0.5" :y2="h * 0.5" :stroke="color" stroke-width="0.8" opacity="0.4" />
      <line :x1="w * 0.2" :y1="h * 0.64" :x2="w * 0.5" :y2="h * 0.64" :stroke="color" stroke-width="0.8" opacity="0.4" />
      <!-- Output terminal (right side) -->
      <rect :x="w * 0.75" :y="h * 0.38" :width="w * 0.15" :height="h * 0.12" :fill="color" opacity="0.6" rx="1" />
      <line :x1="w * 0.5" :y1="h * 0.44" :x2="w * 0.75" :y2="h * 0.44" :stroke="color" stroke-width="1.2" opacity="0.5" />
    </template>

    <!-- DC SPD -->
    <template v-else-if="type === 'dc-spd'">
      <rect :width="w" :height="h" rx="4" :fill="color" fill-opacity="0.08" :stroke="color" stroke-width="1.2" />
      <!-- Shield outline -->
      <path :d="`M ${w*0.5} ${h*0.1} L ${w*0.72} ${h*0.25} L ${w*0.72} ${h*0.55} L ${w*0.5} ${h*0.75} L ${w*0.28} ${h*0.55} L ${w*0.28} ${h*0.25} Z`" fill="none" :stroke="color" stroke-width="1.2" opacity="0.6" />
      <!-- Lightning bolt inside shield -->
      <path :d="`M ${w*0.52} ${h*0.2} L ${w*0.42} ${h*0.45} L ${w*0.52} ${h*0.42} L ${w*0.45} ${h*0.65} L ${w*0.58} ${h*0.38} L ${w*0.48} ${h*0.4} Z`" :fill="color" opacity="0.7" />
      <!-- DC label -->
      <text :x="w * 0.5" :y="h * 0.92" text-anchor="middle" :font-size="Math.min(w, h) * 0.12" font-weight="bold" :fill="color" opacity="0.5">DC</text>
    </template>

    <!-- DC Disconnect -->
    <template v-else-if="type === 'dc-disconnect'">
      <rect :width="w" :height="h" rx="4" :fill="color" fill-opacity="0.08" :stroke="color" stroke-width="1.2" />
      <!-- Switch base line -->
      <line :x1="w * 0.15" :y1="h * 0.5" :x2="w * 0.38" :y2="h * 0.5" :stroke="color" stroke-width="2" opacity="0.7" />
      <!-- Switch blade (angled = open) -->
      <line :x1="w * 0.38" :y1="h * 0.5" :x2="w * 0.65" :y2="h * 0.25" :stroke="color" stroke-width="2.5" opacity="0.8" />
      <!-- Output line -->
      <line :x1="w * 0.62" :y1="h * 0.5" :x2="w * 0.85" :y2="h * 0.5" :stroke="color" stroke-width="2" opacity="0.7" />
      <!-- Pivot dot -->
      <circle :cx="w * 0.38" :cy="h * 0.5" r="3" :fill="color" opacity="0.8" />
      <!-- Contact dot -->
      <circle :cx="w * 0.62" :cy="h * 0.5" r="3" fill="none" :stroke="color" stroke-width="1.5" opacity="0.7" />
      <!-- Handle knob -->
      <rect :x="w * 0.48" :y="h * 0.18" :width="w * 0.12" :height="h * 0.12" rx="2" :fill="color" opacity="0.5" />
      <!-- DC label -->
      <text :x="w * 0.5" :y="h * 0.85" text-anchor="middle" :font-size="Math.min(w, h) * 0.13" font-weight="bold" :fill="color" opacity="0.5">DC</text>
    </template>

    <!-- Inverter -->
    <template v-else-if="type === 'inverter'">
      <rect :width="w" :height="h" rx="6" :fill="color" fill-opacity="0.08" :stroke="color" stroke-width="1.2" />
      <!-- Inner housing -->
      <rect :x="w * 0.08" :y="h * 0.08" :width="w * 0.84" :height="h * 0.84" rx="4" fill="none" :stroke="color" stroke-width="0.8" opacity="0.4" />
      <!-- DC input side - flat line symbol -->
      <line :x1="w * 0.12" :y1="h * 0.38" :x2="w * 0.28" :y2="h * 0.38" :stroke="color" stroke-width="2" opacity="0.7" />
      <line :x1="w * 0.14" :y1="h * 0.44" :x2="w * 0.26" :y2="h * 0.44" :stroke="color" stroke-width="1" stroke-dasharray="3,2" opacity="0.5" />
      <!-- Arrow -->
      <path :d="`M ${w*0.32} ${h*0.4} L ${w*0.45} ${h*0.4}`" :stroke="color" stroke-width="1.5" opacity="0.6" />
      <path :d="`M ${w*0.42} ${h*0.36} L ${w*0.46} ${h*0.4} L ${w*0.42} ${h*0.44}`" :stroke="color" stroke-width="1.5" fill="none" opacity="0.6" />
      <!-- AC output side - sine wave -->
      <path :d="`M ${w*0.52} ${h*0.4} Q ${w*0.58} ${h*0.25} ${w*0.64} ${h*0.4} Q ${w*0.7} ${h*0.55} ${w*0.76} ${h*0.4}`" fill="none" :stroke="color" stroke-width="2" opacity="0.7" />
      <!-- Display/status area -->
      <rect :x="w * 0.3" :y="h * 0.58" :width="w * 0.4" :height="h * 0.18" rx="2" fill="none" :stroke="color" stroke-width="0.8" opacity="0.4" />
      <!-- Status LEDs -->
      <circle :cx="w * 0.38" :cy="h * 0.67" r="2" fill="#4CAF50" opacity="0.7" />
      <circle :cx="w * 0.5" :cy="h * 0.67" r="2" :fill="color" opacity="0.5" />
      <circle :cx="w * 0.62" :cy="h * 0.67" r="2" :fill="color" opacity="0.3" />
      <!-- Heat sink fins (bottom) -->
      <line :x1="w * 0.15" :y1="h * 0.88" :x2="w * 0.15" :y2="h * 0.95" :stroke="color" stroke-width="0.8" opacity="0.3" />
      <line :x1="w * 0.3" :y1="h * 0.88" :x2="w * 0.3" :y2="h * 0.95" :stroke="color" stroke-width="0.8" opacity="0.3" />
      <line :x1="w * 0.45" :y1="h * 0.88" :x2="w * 0.45" :y2="h * 0.95" :stroke="color" stroke-width="0.8" opacity="0.3" />
      <line :x1="w * 0.6" :y1="h * 0.88" :x2="w * 0.6" :y2="h * 0.95" :stroke="color" stroke-width="0.8" opacity="0.3" />
      <line :x1="w * 0.75" :y1="h * 0.88" :x2="w * 0.75" :y2="h * 0.95" :stroke="color" stroke-width="0.8" opacity="0.3" />
      <line :x1="w * 0.85" :y1="h * 0.88" :x2="w * 0.85" :y2="h * 0.95" :stroke="color" stroke-width="0.8" opacity="0.3" />
    </template>

    <!-- Battery -->
    <template v-else-if="type === 'battery'">
      <rect :width="w" :height="h" rx="4" :fill="color" fill-opacity="0.08" :stroke="color" stroke-width="1.2" />
      <!-- Battery symbol - series of plates -->
      <line :x1="w * 0.2" :y1="h * 0.3" :x2="w * 0.2" :y2="h * 0.7" :stroke="color" stroke-width="3" opacity="0.7" />
      <line :x1="w * 0.28" :y1="h * 0.38" :x2="w * 0.28" :y2="h * 0.62" :stroke="color" stroke-width="1.5" opacity="0.7" />
      <line :x1="w * 0.36" :y1="h * 0.3" :x2="w * 0.36" :y2="h * 0.7" :stroke="color" stroke-width="3" opacity="0.7" />
      <line :x1="w * 0.44" :y1="h * 0.38" :x2="w * 0.44" :y2="h * 0.62" :stroke="color" stroke-width="1.5" opacity="0.7" />
      <line :x1="w * 0.52" :y1="h * 0.3" :x2="w * 0.52" :y2="h * 0.7" :stroke="color" stroke-width="3" opacity="0.7" />
      <line :x1="w * 0.6" :y1="h * 0.38" :x2="w * 0.6" :y2="h * 0.62" :stroke="color" stroke-width="1.5" opacity="0.7" />
      <!-- Connection lines -->
      <line :x1="w * 0.1" :y1="h * 0.5" :x2="w * 0.2" :y2="h * 0.5" :stroke="color" stroke-width="1.5" opacity="0.5" />
      <line :x1="w * 0.6" :y1="h * 0.5" :x2="w * 0.72" :y2="h * 0.5" :stroke="color" stroke-width="1.5" opacity="0.5" />
      <!-- + terminal -->
      <text :x="w * 0.12" :y="h * 0.28" text-anchor="middle" :font-size="Math.min(w, h) * 0.16" font-weight="bold" fill="#D32F2F" opacity="0.7">+</text>
      <!-- - terminal -->
      <text :x="w * 0.68" :y="h * 0.28" text-anchor="middle" :font-size="Math.min(w, h) * 0.16" font-weight="bold" fill="#333" opacity="0.7">-</text>
      <!-- Charge level bars -->
      <rect :x="w * 0.72" :y="h * 0.32" :width="w * 0.06" :height="h * 0.36" rx="1" fill="none" :stroke="color" stroke-width="0.8" opacity="0.4" />
      <rect :x="w * 0.73" :y="h * 0.42" :width="w * 0.04" :height="h * 0.25" rx="1" :fill="color" opacity="0.3" />
    </template>

    <!-- AC Disconnect -->
    <template v-else-if="type === 'ac-disconnect'">
      <rect :width="w" :height="h" rx="4" :fill="color" fill-opacity="0.08" :stroke="color" stroke-width="1.2" />
      <!-- Switch base line -->
      <line :x1="w * 0.15" :y1="h * 0.45" :x2="w * 0.38" :y2="h * 0.45" :stroke="color" stroke-width="2" opacity="0.7" />
      <!-- Switch blade (angled = open) -->
      <line :x1="w * 0.38" :y1="h * 0.45" :x2="w * 0.62" :y2="h * 0.22" :stroke="color" stroke-width="2.5" opacity="0.8" />
      <!-- Output line -->
      <line :x1="w * 0.6" :y1="h * 0.45" :x2="w * 0.85" :y2="h * 0.45" :stroke="color" stroke-width="2" opacity="0.7" />
      <!-- Pivot dot -->
      <circle :cx="w * 0.38" :cy="h * 0.45" r="3" :fill="color" opacity="0.8" />
      <!-- Contact dot -->
      <circle :cx="w * 0.6" :cy="h * 0.45" r="3" fill="none" :stroke="color" stroke-width="1.5" opacity="0.7" />
      <!-- AC sine wave label -->
      <path :d="`M ${w*0.32} ${h*0.75} Q ${w*0.4} ${h*0.63} ${w*0.48} ${h*0.75} Q ${w*0.56} ${h*0.87} ${w*0.64} ${h*0.75}`" fill="none" :stroke="color" stroke-width="1.5" opacity="0.5" />
    </template>

    <!-- Breaker Panel -->
    <template v-else-if="type === 'breaker-panel'">
      <rect :width="w" :height="h" rx="4" :fill="color" fill-opacity="0.08" :stroke="color" stroke-width="1.2" />
      <!-- Panel door outline -->
      <rect :x="w * 0.1" :y="h * 0.06" :width="w * 0.8" :height="h * 0.88" rx="3" fill="none" :stroke="color" stroke-width="1" opacity="0.5" />
      <!-- Main breaker (top) -->
      <rect :x="w * 0.3" :y="h * 0.1" :width="w * 0.4" :height="h * 0.12" rx="2" :fill="color" opacity="0.3" />
      <line :x1="w * 0.5" :y1="h * 0.22" :x2="w * 0.5" :y2="h * 0.28" :stroke="color" stroke-width="1.5" opacity="0.4" />
      <!-- Center bus bar -->
      <line :x1="w * 0.5" :y1="h * 0.25" :x2="w * 0.5" :y2="h * 0.88" :stroke="color" stroke-width="1.5" opacity="0.3" />
      <!-- Left column breakers -->
      <rect :x="w * 0.18" :y="h * 0.3" :width="w * 0.28" :height="h * 0.1" rx="1.5" :fill="color" fill-opacity="0.2" :stroke="color" stroke-width="0.6" stroke-opacity="0.4" />
      <rect :x="w * 0.18" :y="h * 0.44" :width="w * 0.28" :height="h * 0.1" rx="1.5" :fill="color" fill-opacity="0.2" :stroke="color" stroke-width="0.6" stroke-opacity="0.4" />
      <rect :x="w * 0.18" :y="h * 0.58" :width="w * 0.28" :height="h * 0.1" rx="1.5" :fill="color" fill-opacity="0.2" :stroke="color" stroke-width="0.6" stroke-opacity="0.4" />
      <!-- Right column breakers -->
      <rect :x="w * 0.54" :y="h * 0.3" :width="w * 0.28" :height="h * 0.1" rx="1.5" :fill="color" fill-opacity="0.2" :stroke="color" stroke-width="0.6" stroke-opacity="0.4" />
      <rect :x="w * 0.54" :y="h * 0.44" :width="w * 0.28" :height="h * 0.1" rx="1.5" :fill="color" fill-opacity="0.2" :stroke="color" stroke-width="0.6" stroke-opacity="0.4" />
      <rect :x="w * 0.54" :y="h * 0.58" :width="w * 0.28" :height="h * 0.1" rx="1.5" :fill="color" fill-opacity="0.2" :stroke="color" stroke-width="0.6" stroke-opacity="0.4" />
      <!-- Toggle indicators on breakers -->
      <circle :cx="w * 0.25" :cy="h * 0.35" r="2" fill="#4CAF50" opacity="0.6" />
      <circle :cx="w * 0.25" :cy="h * 0.49" r="2" fill="#4CAF50" opacity="0.6" />
      <circle :cx="w * 0.25" :cy="h * 0.63" r="2" fill="#4CAF50" opacity="0.6" />
      <circle :cx="w * 0.61" :cy="h * 0.35" r="2" fill="#4CAF50" opacity="0.6" />
      <circle :cx="w * 0.61" :cy="h * 0.49" r="2" fill="#4CAF50" opacity="0.6" />
      <circle :cx="w * 0.61" :cy="h * 0.63" r="2" fill="#4CAF50" opacity="0.6" />
    </template>

    <!-- Meter -->
    <template v-else-if="type === 'meter'">
      <rect :width="w" :height="h" rx="4" :fill="color" fill-opacity="0.08" :stroke="color" stroke-width="1.2" />
      <!-- Meter circle -->
      <circle :cx="w * 0.5" :cy="h * 0.42" :r="Math.min(w, h) * 0.28" fill="none" :stroke="color" stroke-width="1.5" opacity="0.6" />
      <!-- Inner circle -->
      <circle :cx="w * 0.5" :cy="h * 0.42" :r="Math.min(w, h) * 0.2" fill="none" :stroke="color" stroke-width="0.6" opacity="0.3" />
      <!-- Dial needle -->
      <line :x1="w * 0.5" :y1="h * 0.42" :x2="w * 0.62" :y2="h * 0.28" :stroke="color" stroke-width="1.5" opacity="0.7" />
      <!-- Needle pivot -->
      <circle :cx="w * 0.5" :cy="h * 0.42" r="2" :fill="color" opacity="0.7" />
      <!-- Scale marks -->
      <line :x1="w * 0.5" :y1="h * 0.42 - Math.min(w,h)*0.24" :x2="w * 0.5" :y2="h * 0.42 - Math.min(w,h)*0.2" :stroke="color" stroke-width="1" opacity="0.4" />
      <line :x1="w * 0.5 - Math.min(w,h)*0.17" :y1="h * 0.42 - Math.min(w,h)*0.17" :x2="w * 0.5 - Math.min(w,h)*0.14" :y2="h * 0.42 - Math.min(w,h)*0.14" :stroke="color" stroke-width="1" opacity="0.4" />
      <line :x1="w * 0.5 + Math.min(w,h)*0.17" :y1="h * 0.42 - Math.min(w,h)*0.17" :x2="w * 0.5 + Math.min(w,h)*0.14" :y2="h * 0.42 - Math.min(w,h)*0.14" :stroke="color" stroke-width="1" opacity="0.4" />
      <!-- kWh label -->
      <text :x="w * 0.5" :y="h * 0.88" text-anchor="middle" :font-size="Math.min(w, h) * 0.13" font-weight="bold" :fill="color" opacity="0.5">kWh</text>
    </template>

    <!-- AC SPD -->
    <template v-else-if="type === 'ac-spd'">
      <rect :width="w" :height="h" rx="4" :fill="color" fill-opacity="0.08" :stroke="color" stroke-width="1.2" />
      <!-- Shield outline -->
      <path :d="`M ${w*0.5} ${h*0.1} L ${w*0.72} ${h*0.25} L ${w*0.72} ${h*0.55} L ${w*0.5} ${h*0.75} L ${w*0.28} ${h*0.55} L ${w*0.28} ${h*0.25} Z`" fill="none" :stroke="color" stroke-width="1.2" opacity="0.6" />
      <!-- Lightning bolt inside shield -->
      <path :d="`M ${w*0.52} ${h*0.2} L ${w*0.42} ${h*0.45} L ${w*0.52} ${h*0.42} L ${w*0.45} ${h*0.65} L ${w*0.58} ${h*0.38} L ${w*0.48} ${h*0.4} Z`" :fill="color" opacity="0.7" />
      <!-- AC sine wave label -->
      <path :d="`M ${w*0.3} ${h*0.88} Q ${w*0.4} ${h*0.78} ${w*0.5} ${h*0.88} Q ${w*0.6} ${h*0.98} ${w*0.7} ${h*0.88}`" fill="none" :stroke="color" stroke-width="1.2" opacity="0.5" />
    </template>

    <!-- ATS (Automatic Transfer Switch) -->
    <template v-else-if="type === 'ats'">
      <rect :width="w" :height="h" rx="5" :fill="color" fill-opacity="0.08" :stroke="color" stroke-width="1.2" />
      <!-- Source 1 input (top left) -->
      <line :x1="w * 0.1" :y1="h * 0.25" :x2="w * 0.32" :y2="h * 0.25" :stroke="color" stroke-width="1.5" opacity="0.6" />
      <text :x="w * 0.13" :y="h * 0.2" :font-size="Math.min(w, h) * 0.08" :fill="color" opacity="0.5">S1</text>
      <!-- Source 2 input (bottom left) -->
      <line :x1="w * 0.1" :y1="h * 0.7" :x2="w * 0.32" :y2="h * 0.7" :stroke="color" stroke-width="1.5" opacity="0.6" />
      <text :x="w * 0.13" :y="h * 0.65" :font-size="Math.min(w, h) * 0.08" :fill="color" opacity="0.5">S2</text>
      <!-- Input contact points -->
      <circle :cx="w * 0.32" :cy="h * 0.25" r="3" :fill="color" opacity="0.7" />
      <circle :cx="w * 0.32" :cy="h * 0.7" r="3" :fill="color" opacity="0.7" />
      <!-- Double-throw switch blade (connected to S1) -->
      <line :x1="w * 0.32" :y1="h * 0.25" :x2="w * 0.62" :y2="h * 0.42" :stroke="color" stroke-width="2.5" opacity="0.8" />
      <!-- Output contact -->
      <circle :cx="w * 0.65" :cy="h * 0.47" r="3" fill="none" :stroke="color" stroke-width="1.5" opacity="0.7" />
      <!-- Output line -->
      <line :x1="w * 0.65" :y1="h * 0.47" :x2="w * 0.88" :y2="h * 0.47" :stroke="color" stroke-width="1.5" opacity="0.6" />
      <text :x="w * 0.78" :y="h * 0.42" :font-size="Math.min(w, h) * 0.08" :fill="color" opacity="0.5">OUT</text>
      <!-- AUTO label -->
      <text :x="w * 0.5" :y="h * 0.92" text-anchor="middle" :font-size="Math.min(w, h) * 0.09" font-weight="bold" :fill="color" opacity="0.4">AUTO</text>
    </template>

    <!-- Grid (Utility Power) -->
    <template v-else-if="type === 'grid'">
      <rect :width="w" :height="h" rx="4" :fill="color" fill-opacity="0.08" :stroke="color" stroke-width="1.2" />
      <!-- Transmission tower -->
      <!-- Tower base -->
      <line :x1="w * 0.35" :y1="h * 0.85" :x2="w * 0.5" :y2="h * 0.15" :stroke="color" stroke-width="1.5" opacity="0.6" />
      <line :x1="w * 0.65" :y1="h * 0.85" :x2="w * 0.5" :y2="h * 0.15" :stroke="color" stroke-width="1.5" opacity="0.6" />
      <!-- Cross braces -->
      <line :x1="w * 0.39" :y1="h * 0.65" :x2="w * 0.61" :y2="h * 0.65" :stroke="color" stroke-width="1" opacity="0.5" />
      <line :x1="w * 0.42" :y1="h * 0.45" :x2="w * 0.58" :y2="h * 0.45" :stroke="color" stroke-width="1" opacity="0.5" />
      <!-- Cross X braces -->
      <line :x1="w * 0.39" :y1="h * 0.65" :x2="w * 0.58" :y2="h * 0.45" :stroke="color" stroke-width="0.6" opacity="0.3" />
      <line :x1="w * 0.61" :y1="h * 0.65" :x2="w * 0.42" :y2="h * 0.45" :stroke="color" stroke-width="0.6" opacity="0.3" />
      <!-- Arms -->
      <line :x1="w * 0.2" :y1="h * 0.3" :x2="w * 0.8" :y2="h * 0.3" :stroke="color" stroke-width="1.5" opacity="0.6" />
      <line :x1="w * 0.25" :y1="h * 0.18" :x2="w * 0.75" :y2="h * 0.18" :stroke="color" stroke-width="1.2" opacity="0.5" />
      <!-- Power lines (catenary curves) -->
      <path :d="`M ${w*0.08} ${h*0.32} Q ${w*0.15} ${h*0.38} ${w*0.2} ${h*0.3}`" fill="none" :stroke="color" stroke-width="0.8" opacity="0.4" />
      <path :d="`M ${w*0.8} ${h*0.3} Q ${w*0.85} ${h*0.38} ${w*0.92} ${h*0.32}`" fill="none" :stroke="color" stroke-width="0.8" opacity="0.4" />
      <!-- Insulators -->
      <circle :cx="w * 0.25" :cy="h * 0.3" r="2" :fill="color" opacity="0.5" />
      <circle :cx="w * 0.75" :cy="h * 0.3" r="2" :fill="color" opacity="0.5" />
      <circle :cx="w * 0.3" :cy="h * 0.18" r="1.5" :fill="color" opacity="0.5" />
      <circle :cx="w * 0.7" :cy="h * 0.18" r="1.5" :fill="color" opacity="0.5" />
    </template>

    <!-- Load (Home) -->
    <template v-else-if="type === 'load'">
      <rect :width="w" :height="h" rx="4" :fill="color" fill-opacity="0.08" :stroke="color" stroke-width="1.2" />
      <!-- House roof -->
      <path :d="`M ${w*0.15} ${h*0.45} L ${w*0.5} ${h*0.1} L ${w*0.85} ${h*0.45}`" fill="none" :stroke="color" stroke-width="1.5" opacity="0.6" />
      <!-- House body -->
      <rect :x="w * 0.2" :y="h * 0.45" :width="w * 0.6" :height="h * 0.42" fill="none" :stroke="color" stroke-width="1.2" opacity="0.5" />
      <!-- Door -->
      <rect :x="w * 0.42" :y="h * 0.6" :width="w * 0.16" :height="h * 0.27" fill="none" :stroke="color" stroke-width="0.8" opacity="0.4" />
      <!-- Window -->
      <rect :x="w * 0.26" :y="h * 0.52" :width="w * 0.12" :height="h * 0.12" fill="none" :stroke="color" stroke-width="0.8" opacity="0.4" />
      <line :x1="w * 0.32" :y1="h * 0.52" :x2="w * 0.32" :y2="h * 0.64" :stroke="color" stroke-width="0.5" opacity="0.3" />
      <line :x1="w * 0.26" :y1="h * 0.58" :x2="w * 0.38" :y2="h * 0.58" :stroke="color" stroke-width="0.5" opacity="0.3" />
      <!-- Lightning bolt (power symbol) -->
      <path :d="`M ${w*0.68} ${h*0.48} L ${w*0.64} ${h*0.58} L ${w*0.69} ${h*0.56} L ${w*0.65} ${h*0.68} L ${w*0.72} ${h*0.54} L ${w*0.67} ${h*0.56} Z`" :fill="color" opacity="0.5" />
    </template>

    <!-- Fallback for unknown types -->
    <template v-else>
      <rect :width="w" :height="h" rx="6" :fill="color" fill-opacity="0.1" :stroke="color" stroke-width="1.2" />
      <text :x="w / 2" :y="h / 2 + 4" text-anchor="middle" :font-size="11" :fill="color" opacity="0.6">?</text>
    </template>
  </g>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { LayoutComponentType } from '@/types'

const props = defineProps<{
  type: LayoutComponentType
  width: number
  height: number
  color: string
}>()

const w = computed(() => props.width)
const h = computed(() => props.height)
const color = computed(() => props.color)
</script>
