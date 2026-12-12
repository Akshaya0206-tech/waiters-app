/**
 * The React Native preset prefers `.native` files. Reanimated's native
 * initializer needs a native module that Jest does not have, so that single
 * file is resolved to its JavaScript version instead.
 */
/** @type {import('jest-resolve').SyncResolver} */
module.exports = (request, options) => {
  const isInitializer = request.endsWith('/initializers') && options.basedir.includes('react-native-reanimated');
  return options.defaultResolver(request, {
    ...options,
    extensions: isInitializer ? options.extensions?.filter((ext) => !ext.includes('native')) : options.extensions,
  });
};
