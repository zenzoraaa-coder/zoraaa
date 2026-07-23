import contentData from "../content-data.js";
import RenderContent from './render-content.js';

// ============================================================
// Main entry point
// Imports all features and boots them on page load.
// ============================================================
import { Loader } from './loader.js';
import { Stars } from './stars-background.js';
import { ProfileImage } from './profile-image.js';

function loadProject() {
  RenderContent();
  Stars.init();
  Loader.work();
  ProfileImage.init(contentData.profileImage);

  setTimeout(function () {
    $('.wrapper').addClass('home');
    $('.template').hide();
    $('.template[data-template="home"]').show().addClass('current');

    Loader.stop(function () {
      setTimeout(function () {
        $('#signature').removeClass('loading');
      }, Loader.delay * 1.5);
    });
  }, 200);
}

loadProject();