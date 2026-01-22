import React from "react";
export default function Advertisement() {
  return (
    <div className="ads-resturant-frame">
      <video
        className={"ads-video"}
        autoPlay={true}
        loop
        muted
        playsInline
        data-video-media=""
      >
        <source type="video/mp4" src="video/car-ads.mp4" />
      </video>
    </div>
  );
}
