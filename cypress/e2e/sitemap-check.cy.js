import { XMLParser } from 'fast-xml-parser';

describe('Sitemap Validation', () => {

  it('Validates sitemap and sends report', () => {

    const sitemapUrl = `${Cypress.config('baseUrl')}/sitemap.xml`;
    let errorLogs = [];

    cy.request(sitemapUrl).then((response) => {

      const parser = new XMLParser();
      const jsonObj = parser.parse(response.body);

      const rawData = jsonObj.urlset?.url || jsonObj.sitemapindex?.sitemap;

      if (!rawData) {
        throw new Error('No URLs found in sitemap');
      }

      const entries = Array.isArray(rawData) ? rawData : [rawData];
      const urlList = entries.map(e => e.loc);

      cy.wrap(urlList).each((url) => {

        cy.task('checkUrl', url).then((result) => {

          if (result.status !== 200) {
            errorLogs.push({
              URL: url,
              Status: result.status,
              Timestamp: new Date().toLocaleString()
            });
          }

        });

      });

    });

    cy.then(() => {

      if (errorLogs.length > 0) {

        const fileName = 'Sitemap_Errors.xlsx';

        cy.task('generateExcel', {
          fileName,
          data: errorLogs
        }).then((filePath) => {

          cy.task('sendEmail', {
            filePath,
            recipient: 'rahulrn3241@gmail.com',
            subject: `⚠️ Sitemap Error Report`
          });

        });

        throw new Error(`Found ${errorLogs.length} sitemap errors`);

      } else {

        cy.task('sendEmail', {
          filePath: '',
          recipient: 'rahulrn3241@gmail.com',
          subject: `✅ Sitemap Passed Successfully`
        });

      }

    });

  });

});