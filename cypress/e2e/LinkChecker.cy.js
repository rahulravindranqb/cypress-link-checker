describe('Crawl and Check Links', () => {

  it('Checks internal links and generates a report', () => {

    const brokenLinks = [];
    const links = [];
    const targetUrl = Cypress.config('baseUrl');

    if (!targetUrl) {
      throw new Error('Base URL not defined');
    }

    cy.visit(targetUrl);

    // Collect links
    cy.get('a', { timeout: 10000 }).each(($el) => {
      const href = $el.prop('href');

      if (href && href.startsWith(targetUrl)) {
        links.push(href);
      }
    });

    // Remove duplicates
    cy.then(() => {
      const uniqueLinks = [...new Set(links)];

      cy.wrap(uniqueLinks).each((href) => {

        cy.task('checkUrl', href).then((result) => {

          if (result.status !== 200) {
            brokenLinks.push({
              url: href,
              status: result.status,
              timestamp: new Date().toLocaleString()
            });
          }

        });

      });
    });

    // Generate report
    cy.then(() => {

      if (brokenLinks.length > 0) {

        const fileName = 'BrokenLinks_Report.xlsx';

        cy.task('generateExcel', {
          fileName,
          data: brokenLinks
        }).then((filePath) => {

          cy.task('sendEmail', {
            filePath,
            recipient: 'rahulrn3241@gmail.com',
            subject: `⚠️ Broken Links Report: ${targetUrl}`
          });

        });

        throw new Error(`Found ${brokenLinks.length} broken links`);

      } else {

        cy.task('sendEmail', {
          filePath: '',
          recipient: 'rahulrn3241@gmail.com',
          subject: `✅ No Broken Links Found: ${targetUrl}`
        });

      }

    });

  });

});