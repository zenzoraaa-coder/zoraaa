import contentData from "../content-data.js";

function RenderContent () {
  let HomeHTML = `
    <main>
      <h1 class="heading-text">
        <span class="name color-red">
          I'm <mark>${contentData.name}</mark> dev
        </span>
        <span class="skill">${contentData.skill}</span>
      </h1>
      <div class="info-container">
        <span class="email">${contentData.email}</span>
        <span class="contact-number">${contentData.contactNumber}</span>
      </div>

      <a class="resume link color-red" href="${contentData.resume}" title="Download my résumé" download="${contentData.resume}">Download my resume</a>
    </main>
    
    <nav class="social-nav">
      <div class="links">
        <a class="link small alt" href="${contentData.facebookLink}" title="Facebook" target="_blank">Facebook</a>
        <a class="link small alt" href="${contentData.twitterLink}" title="Twitter" target="_blank">Twitter</a>
        <a class="link small alt" href="${contentData.instagramLink}" title="Instagram" target="_blank">Instagram</a>
        <a class="link small alt" href="${contentData.tiktokLink}" title="tiktok" target="_blank">Tiktok</a>
      </div>
    </nav>
  `

  document.querySelector('#home').innerHTML = HomeHTML;
}

export default RenderContent;