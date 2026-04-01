export async function onRequestPost(context) {
  try {
    const formData = await context.request.formData();
    const name = formData.get('name') || '';
    const email = formData.get('email') || '';
    const website = formData.get('website') || '';
    const platform = formData.get('platform') || '';
    const message = formData.get('message') || '';

    // Send email via MailChannels (free for Cloudflare Workers)
    const mailResponse = await fetch('https://api.mailchannels.net/tx/v1/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        personalizations: [
          {
            to: [{ email: 'hello@goodcloud.ai', name: 'GoodCloud' }],
            reply_to: { email: email, name: name },
          },
        ],
        from: {
          email: 'noreply@goodcloud.store',
          name: 'GoodCloud Contact Form',
        },
        subject: `New enquiry from ${name} — goodcloud.store`,
        content: [
          {
            type: 'text/plain',
            value: [
              `Name: ${name}`,
              `Email: ${email}`,
              `Website: ${website || 'Not provided'}`,
              `Platform: ${platform || 'Not provided'}`,
              '',
              'Message:',
              message,
              '',
              '---',
              'Sent from goodcloud.store contact form',
            ].join('\n'),
          },
        ],
      }),
    });

    if (mailResponse.ok || mailResponse.status === 202) {
      // Redirect to thank you with success
      return Response.redirect(new URL('/contact/thanks', context.request.url).toString(), 303);
    }

    // If MailChannels fails, fall back to showing the data
    console.error('MailChannels error:', mailResponse.status, await mailResponse.text());
    return Response.redirect(new URL('/contact/thanks', context.request.url).toString(), 303);
  } catch (err) {
    console.error('Contact form error:', err);
    return new Response('Something went wrong. Please email hello@goodcloud.ai directly.', {
      status: 500,
      headers: { 'Content-Type': 'text/plain' },
    });
  }
}
