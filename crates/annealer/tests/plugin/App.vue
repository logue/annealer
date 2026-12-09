<template>
  <main id="app">
    <code-mirror
      @update:model-value="save"
      :extensions="extensions"
      :theme="theme"
      :dark="dark"
      basic
      :lang="lang"
      class="editor"
      v-model="code"
      :linter="linter"
      tab
      placeholder="Write here"
    ></code-mirror>
    <vrm-canvas
      @load="ready"
      :camera-euler="euler"
      :ambient-light="light"
      :aspect-ratio="3 / 4"
      :width="480"
      :model-data="model"
      ref="canvas"
      :animation-data="motion"
      auto-blink
      show-grid
      :camera-distance="2"
      :expressions="{ happy: 1 }"
      :shader-pass="pass"
    ></vrm-canvas>
  </main>
</template>
