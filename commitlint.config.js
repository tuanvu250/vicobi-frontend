module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'header-max-length': [2, 'always', 200],
    'body-max-length': [0, 'always', Infinity],
    'type-enum': [
      2,
      'always',
      [
        'feat',     // Tính năng mới
        'fix',      // Fix bug
        'docs',     // Cập nhật documentation
        'style',    // Format code (không ảnh hưởng logic)
        'refactor', // Refactor code
        'perf',     // Cải thiện performance
        'test',     // Thêm tests
        'chore',    // Các thay đổi khác (config, dependencies...)
        'revert',   // Revert commit trước
        'build',    // Thay đổi build system
        'ci',       // Thay đổi CI/CD
      ],
    ],
    'subject-case': [0], // Không enforce case cho subject
  },
};
