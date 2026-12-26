import React, { useEffect, useState, useRef } from "react";
import NavigationBar from "../compenent/layout/NavigationBar";
import Sidebar from "./Sidebar";
import classes from "./ShowPdfResidanat.module.css";
import { useMediaQuery } from "react-responsive";

import { Document, Page, pdfjs } from "react-pdf";
import pdfWorkerUrl from "~pdfjs/legacy/build/pdf.worker.min.mjs?url";
import useLocalStorage from "use-local-storage";
import { useLocation, useNavigate } from "react-router-dom";

import fondamentaux from "../compenent/layout/pdf/sujet_residanat_fondamentaux_final.pdf";
import clinique from "../compenent/layout/pdf/sujet_residanat_clinique_final.pdf";
import sujet_rattrapage from "../compenent/layout/pdf/sujet_rattrapage.pdf";
import sujet_residanat_2015_2019_cmplt from "../compenent/layout/pdf/sujet_residanat_2015_2019_cmplt.pdf";
import sujet_residanat_2020_2024_cmplt from "../compenent/layout/pdf/sujet_residanat_2020_2024_cmplt.pdf";

import sujet_externat_partie_01 from "../compenent/layout/pdf/sujet_externat_partie_01.pdf";
import sujet_externat_partie_02 from "../compenent/layout/pdf/sujet_externat_partie_02.pdf";
import rattrapage_u2_2eme from "../compenent/layout/pdf/rattrapage_u2_2eme.pdf";
import rattrapage_u4_2eme from "../compenent/layout/pdf/rattrapage_u4_2eme.pdf";
import rattrapage_u5_2eme from "../compenent/layout/pdf/rattrapage_u5_2eme.pdf";
import rattrapage_genetique_2eme from "../compenent/layout/pdf/rattrapage_genetique_2eme.pdf";
import rattrapage_immuno_2eme from "../compenent/layout/pdf/rattrapage_immuno_2eme.pdf";

import rattrapage_immuno_3eme from "../compenent/layout/pdf/rattrapage_immuno_3eme.pdf";

import rattrapage_gastro from "../compenent/layout/pdf/rattrapage_gastro.pdf";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const pdfMap = {
  fondamentaux: fondamentaux,
  clinique: clinique,
  sujet_rattrapage: sujet_rattrapage,
  sujet_residanat_2015_2019_cmplt: sujet_residanat_2015_2019_cmplt,
  sujet_residanat_2020_2024_cmplt: sujet_residanat_2020_2024_cmplt,
  sujet_externat_partie_01: sujet_externat_partie_01,
  sujet_externat_partie_02: sujet_externat_partie_02,
  rattrapage_u2_2eme: rattrapage_u2_2eme,
  rattrapage_u4_2eme: rattrapage_u4_2eme,
  rattrapage_u5_2eme: rattrapage_u5_2eme,
  rattrapage_genetique_2eme: rattrapage_genetique_2eme,
  rattrapage_immuno_2eme: rattrapage_immuno_2eme,
  rattrapage_immuno_3eme: rattrapage_immuno_3eme,
  rattrapage_gastro: rattrapage_gastro,
};

// Blocks right click / long press ("Save image as"), dragging the page image
// out of the browser, and text selection on the PDF viewer.
const protectProps = {
  onContextMenu: (e) => e.preventDefault(),
  onDragStart: (e) => e.preventDefault(),
  style: {
    userSelect: "none",
    WebkitUserSelect: "none",
    WebkitTouchCallout: "none",
  },
};

// Only draws the page while it is near the screen. Some PDFs have 300+ pages,
// and drawing them all at once exhausts the memory of many phones.
function LazyPage({ pageNumber, width }) {
  const wrapperRef = useRef(null);
  const [isNear, setIsNear] = useState(false);
  const [height, setHeight] = useState(width * 1.415); // A4 until loaded

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => setIsNear(entries[entries.length - 1].isIntersecting),
      { rootMargin: "1000px 0px" },
    );
    observer.observe(wrapperRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapperRef} style={{ width, minHeight: height }}>
      {isNear && (
        <Page
          width={width}
          pageNumber={pageNumber}
          onLoadSuccess={(page) => setHeight(page.height)}
          renderTextLayer={false}
          renderAnnotationLayer={false}
        />
      )}
    </div>
  );
}

function ShowPdfResidanat() {
  const [startWithRattrapage, setStartWithRattrapage] = useState(false);
  const navigate = useNavigate();
  const { state } = useLocation();
  const [sjtresidanat, setSjtresidanat] = useState(null);
  const [isDark] = useLocalStorage("isDark", false);
  const [ShowSideBare, setShowSideBare] = useState(false);
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [zoom, setZoom] = useState(1);
  //************************************************************* */
  const isDesktopOrLaptop = useMediaQuery({
    query: "(min-width: 1224px)",
  });
  const isBigScreen = useMediaQuery({ query: "(min-width: 1824px)" });
  const isTabletOrMobile = useMediaQuery({ query: "(max-width: 1224px)" });
  const isPortrait = useMediaQuery({ query: "(orientation: portrait)" });
  const isRetina = useMediaQuery({ query: "(min-resolution: 2dppx)" });
  /******************************************************************* */

  // Handle missing state
  useEffect(() => {
    if (!state?.sjetResidant) {
      navigate("/");
      return;
    }

    const pdfPath = pdfMap[state.sjetResidant];

    if (state.sjetResidant?.startsWith("rattrapage")) {
      setStartWithRattrapage(true);
    } else {
      setStartWithRattrapage(false);
    }

    if (pdfPath) {
      setSjtresidanat(pdfPath);
    } else {
      console.error("PDF not found for:", state.sjetResidant);
    }
  }, [state, navigate]);

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setIsLoading(false);
  };

  const changePage = (offset) => {
    setPageNumber((prev) => Math.max(1, Math.min(prev + offset, numPages)));
  };

  const zoomIn = () => setZoom((prev) => Math.min(prev + 0.1, 2));
  const zoomOut = () => setZoom((prev) => Math.max(prev - 0.1, 0.5));
  const resetZoom = () => setZoom(1);

  // Sidebar handler
  const etatsidebare = (etat) => {
    setShowSideBare(etat);
  };

  return (
    <>
      {isDesktopOrLaptop && !startWithRattrapage && (
        <div
          className={classes.container}
          data-theme={isDark ? "dark" : "light"}
        >
          <NavigationBar changeetatsidebar={etatsidebare} />

          <div className={classes.contentContainer}>
            {ShowSideBare && (
              <div className={classes.sidebar}>
                <Sidebar />
              </div>
            )}

            <div className={classes.mainContent}>
              {!sjtresidanat ? (
                <div className={classes.loading}>Loading document...</div>
              ) : (
                <div className={classes.pdfViewerWrapper} {...protectProps}>
                  {/* Watermark overlay */}
                  <div className={classes.watermark}>
                    Confidential - Do Not Distribute
                  </div>

                  {/* Transparent overlay to intercept events */}
                  <div className={classes.pdfProtectionOverlay}></div>

                  <div className={classes.pdfControls}>
                    <div className={classes.pageControls}>
                      <button
                        onClick={() => changePage(-1)}
                        disabled={pageNumber <= 1}
                        className={classes.controlBtn}
                      >
                        &larr; Prev
                      </button>

                      <span className={classes.pageInfo}>
                        Page {pageNumber} of {numPages || "--"}
                      </span>

                      <button
                        onClick={() => changePage(1)}
                        disabled={pageNumber >= (numPages || 0)}
                        className={classes.controlBtn}
                      >
                        Next &rarr;
                      </button>
                    </div>

                    <div className={classes.zoomControls}>
                      <button
                        className={classes.zoomBtn}
                        onClick={zoomOut}
                        disabled={zoom <= 0.5}
                      >
                        -
                      </button>
                      <button className={classes.zoomBtn} onClick={resetZoom}>
                        {Math.round(zoom * 100)}%
                      </button>
                      <button
                        className={classes.zoomBtn}
                        onClick={zoomIn}
                        disabled={zoom >= 2}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className={classes.pdfContainer}>
                    {isLoading && (
                      <div className={classes.loading}>Loading page...</div>
                    )}

                    <Document
                      file={sjtresidanat}
                      onLoadSuccess={onDocumentLoadSuccess}
                      loading={
                        <div className={classes.loading}>
                          Loading document...
                        </div>
                      }
                    >
                      <Page
                        className={classes.pdfPage}
                        pageNumber={pageNumber}
                        width={isDesktopOrLaptop ? 800 * zoom : 300 * zoom}
                        renderTextLayer={false}
                        renderAnnotationLayer={false}
                      />
                    </Document>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {isDesktopOrLaptop && startWithRattrapage && (
        <div
          className={classes.container}
          data-theme={isDark ? "dark" : "light"}
        >
          <NavigationBar changeetatsidebar={etatsidebare} />

          <div className={classes.contentContainer}>
            {ShowSideBare && (
              <div className={classes.sidebar}>
                <Sidebar />
              </div>
            )}

            <div className={classes.mainContent}>
              {!sjtresidanat ? (
                <div className={classes.loading}>Loading document...</div>
              ) : (
                <div className={classes.pdfViewerWrapper} {...protectProps}>
                  {/* Watermark overlay */}
                  <div className={classes.watermark}>
                    Confidential - Do Not Distribute
                  </div>

                  {/* Transparent overlay to intercept events */}
                  <div className={classes.pdfProtectionOverlay}></div>

                  <div className={classes.pdfControls}>
                    <div className={classes.pageControls}>
                      <button
                        onClick={() => changePage(-1)}
                        disabled={pageNumber <= 1}
                        className={classes.controlBtn}
                      >
                        &larr; Prev
                      </button>

                      <span className={classes.pageInfo}>
                        Page {pageNumber} of {numPages || "--"}
                      </span>

                      <button
                        onClick={() => changePage(1)}
                        disabled={pageNumber >= (numPages || 0)}
                        className={classes.controlBtn}
                      >
                        Next &rarr;
                      </button>
                    </div>

                    <div className={classes.zoomControls}>
                      <button
                        className={classes.zoomBtn}
                        onClick={zoomOut}
                        disabled={zoom <= 0.5}
                      >
                        -
                      </button>
                      <button className={classes.zoomBtn} onClick={resetZoom}>
                        {Math.round(zoom * 100)}%
                      </button>
                      <button
                        className={classes.zoomBtn}
                        onClick={zoomIn}
                        disabled={zoom >= 2}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className={classes.pdfContainer_startrattra}>
                    {isLoading && (
                      <div className={classes.loading}>Loading page...</div>
                    )}

                    <Document
                      file={sjtresidanat}
                      onLoadSuccess={onDocumentLoadSuccess}
                      loading={
                        <div className={classes.loading}>
                          Loading document...
                        </div>
                      }
                    >
                      <Page
                        className={classes.pdfPage_startrattra}
                        pageNumber={pageNumber}
                        width={isDesktopOrLaptop ? 800 * zoom : 500 * zoom}
                        renderTextLayer={false}
                        renderAnnotationLayer={false}
                      />
                    </Document>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {isTabletOrMobile && !startWithRattrapage && (
        <>
          <NavigationBar changeetatsidebar={etatsidebare} />
          <div className={classes.contentContainer}>
            {ShowSideBare && (
              <div className={classes.sidebar}>
                <Sidebar />
              </div>
            )}
          </div>
          <div
            className={classes.contanerspace_phone}
            {...protectProps}
            data-theme={isDark ? "dark" : "light"}
          >
            <div className="d-flex align-items-center justify-content-center flex-column">
              <div className={classes.documentdiv_phone}>
                <Document
                  file={sjtresidanat}
                  onLoadSuccess={onDocumentLoadSuccess}
                >
                  <div className={classes.documentpage_phone}>
                    {Array.apply(null, Array(numPages))
                      .map((x, i) => i + 1)
                      .map((page) => {
                        return (
                          <LazyPage key={page} width={300} pageNumber={page} />
                        );
                      })}
                  </div>
                </Document>
              </div>
            </div>
          </div>
        </>
      )}{" "}
      {isTabletOrMobile && startWithRattrapage && (
        <>
          <NavigationBar changeetatsidebar={etatsidebare} />
          <div className={classes.contentContainer}>
            {ShowSideBare && (
              <div className={classes.sidebar}>
                <Sidebar />
              </div>
            )}
          </div>
          <div
            className={classes.contanerspace_phone}
            {...protectProps}
            data-theme={isDark ? "dark" : "light"}
          >
            <div className={classes.documentdivratrra_phone}>
              <div>
                <Document
                  file={sjtresidanat}
                  onLoadSuccess={onDocumentLoadSuccess}
                >
                  <div className={classes.documentpageratrra_phone}>
                    {Array.apply(null, Array(numPages))
                      .map((x, i) => i + 1)
                      .map((page) => {
                        return (
                          <Page
                            key={page}
                            width={320}
                            pageNumber={page}
                            renderTextLayer={false}
                            renderAnnotationLayer={false}
                          />
                        );
                      })}
                  </div>
                </Document>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default ShowPdfResidanat;
