import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import pluginOxlint from 'eslint-plugin-oxlint'
import skipFormatting from 'eslint-config-prettier/flat'

export default defineConfig([
	globalIgnores([
		'**/dist/**',
		'**/dist-ssr/**',
		'**/coverage/**',
		'**/contact-prices-update/**',
	]),

	{
		files: ['src/**/*.{js,vue}'],
		languageOptions: { globals: globals.browser },
	},

	js.configs.recommended,

	{
		files: ['scripts/**/*.js', '*.config.js', 'functions/**/*.mjs'],
		languageOptions: { globals: globals.node },
	},

	{
		name: 'functions/node-files',
		files: ['functions/**/*.js'],
		languageOptions: {
			sourceType: 'commonjs',
			globals: {
				...globals.node,
			},
		},
	},

	...pluginVue.configs['flat/essential'],

	...pluginOxlint.buildFromOxlintConfigFile('.oxlintrc.json'),

	skipFormatting,

	{
		rules: {
			'vue/multi-word-component-names': 'off',
			curly: ['error', 'multi-line'],
		},
	},
])
