if [ "$NODE_ENV" == "staging" ]; then
  BASE_URL="https://dev-app.tablecloth.io/_next/"
elif [ "$NODE_ENV" == "production" ]; then
  BASE_URL="https://app.tablecloth.io/_next/"
else
  exit 0
fi

bugsnag-source-maps upload-browser \
  --api-key $NEXT_PUBLIC_BUGSNAG_KEY \
  --app-version $HEROKU_RELEASE_VERSION \
  --base-url $BASE_URL \
  --directory ./.next \
  --overwrite