const expo = require('eslint-config-expo/flat');
module.exports = [...expo,{ignores:['web/**','android/**','dist/**']}];
