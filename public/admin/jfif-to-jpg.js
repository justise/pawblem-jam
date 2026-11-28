/*
 * Lets the site editor accept .jfif photos (what Windows and some browsers
 * name JPEGs saved from the web). A .jfif file is an ordinary JPEG, but Decap
 * only treats jpg/jpeg/png/gif/webp/svg/bmp/tiff/avif as images, so a .jfif
 * upload got no preview and didn't show up as a photo.
 *
 * This renames any .jfif (or .jpe) file to .jpg as it's picked or dropped,
 * before Decap sees it. The image data is unchanged.
 */
(function () {
    var JPEG_ALIAS = /\.(jfif|pjpeg|pjp|jpe)$/i;

    function needsRename(files) {
        for (var i = 0; i < files.length; i++) {
            if (JPEG_ALIAS.test(files[i].name)) return true;
        }
        return false;
    }

    function renamed(files) {
        var dt = new DataTransfer();
        for (var i = 0; i < files.length; i++) {
            var f = files[i];
            if (JPEG_ALIAS.test(f.name)) {
                f = new File([f], f.name.replace(JPEG_ALIAS, '.jpg'), {
                    type: 'image/jpeg',
                    lastModified: f.lastModified,
                });
            }
            dt.items.add(f);
        }
        return dt.files;
    }

    // "Upload" button: swap the files on the input before Decap's own
    // change handler (which runs later, in the bubble phase) reads them.
    document.addEventListener(
        'change',
        function (e) {
            var input = e.target;
            if (!input || input.type !== 'file' || !input.files) return;
            if (needsRename(input.files)) input.files = renamed(input.files);
        },
        true
    );

    // Drag-and-drop onto the media library: a drop event's files can't be
    // replaced, so stop it and re-dispatch a copy carrying the renamed files.
    document.addEventListener(
        'drop',
        function (e) {
            var files = e.dataTransfer && e.dataTransfer.files;
            if (!files || !needsRename(files)) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            var dt = new DataTransfer();
            var list = renamed(files);
            for (var i = 0; i < list.length; i++) dt.items.add(list[i]);
            e.target.dispatchEvent(
                new DragEvent('drop', {
                    bubbles: true,
                    cancelable: true,
                    clientX: e.clientX,
                    clientY: e.clientY,
                    dataTransfer: dt,
                })
            );
        },
        true
    );
})();
