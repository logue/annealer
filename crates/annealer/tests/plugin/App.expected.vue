<template>
  <main id="app">
    <code-mirror
      v-model="code"
      class="editor"
      placeholder="Write here"
      basic
      :linter="linter"
      :dark="dark"
      :theme="theme"
      tab
      :extensions="extensions"
      :lang="lang"
      @update:model-value="save"
    />
    <vrm-canvas
      ref="canvas"
      :width="480"
      :aspect-ratio="3 / 4"
      :model-data="model"
      :animation-data="motion"
      :expressions="{ happy: 1 }"
      auto-blink
      show-grid
      :camera-distance="2"
      :camera-euler="euler"
      :ambient-light="light"
      :shader-pass="pass"
      @load="ready"
    />
  </main>
</template>
