interface ErrorBannerProps {
  message: string;
}

function ErrorBanner(props: ErrorBannerProps) {
  if (!props.message) {
    return null;
  }

  return <p className="error-message">{props.message}</p>;
}

export default ErrorBanner;
