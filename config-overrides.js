module.exports = function override(config) {

    const fallback = config.resolve.fallback || {};
    Object.assign(fallback, {
        buffer: require.resolve('buffer'),
    });
    config.resolve.fallback = fallback;

    return config;
};