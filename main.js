
      const player = document.getElementById("player");
      const audioInput = document.getElementById("audioInput");
      const startSlider = document.getElementById("startSlider");
      const endSlider = document.getElementById("endSlider");
      const startLabel = document.getElementById("startLabel");
      const endLabel = document.getElementById("endLabel");
      const currTimeLabel = document.getElementById("currTimeLabel");
      const durLabel = document.getElementById("durLabel");
      const newLyricInput = document.getElementById("newLyric");
      const addLyricBtn = document.getElementById("addLyric");
      const markedLyricsList = document.getElementById("markedLyrics");
      const currLyricDiv = document.getElementById("currLyric");

      let markedLyrics = [];
      let lyricData = [];

      // had to change this cause now lyrics have a start and end 
      player.addEventListener("timeupdate", () => {
        // update the time to be whatever current time is
        // use format time to change from seconds to minutes and seconds
        currTimeLabel.textContent = formatTime(player.currentTime);
        // update lyric with whatever is active at the time
        updateCurrLyric(player.currentTime);
      });
      
      // get audio fromuser input
      audioInput.addEventListener("change", e => {
        const file = e.target.files[0];

        // check if file exists, if so set player src to temp url of file
        if (file) player.src = URL.createObjectURL(file);
      });


      // rendering the lyrics user marked 
      function renderMarkedLyrics() {
        // clear
        markedLyricsList.innerHTML = "";
        // go through the lines
        // create list and add span with the timestamped lyric
        markedLyrics.forEach((item, idx) => {
          const li = document.createElement("li");
          // now formated it to look like starttime - endtime lyric
          li.textContent = `${formatLrcTime(item.start)} - ${formatLrcTime(item.end)} ${item.lyric}`;

          // edit button
          const editBtn = document.createElement("button");
          editBtn.textContent = "Edit";
          editBtn.onclick = () => {
            
            /* 
            removed checking for format 00:00.00 text, user now uses sliders to input.
            also, now there is end times, not just start.
            */

            // put lyric into input field so the user can change it if they like
            newLyricInput.value = item.lyric;
            // move start and end sliders to where they were set before
            startSlider.value = item.start;
            endSlider.value = item.end;
            // update the labels too
            startLabel.textContent = formatTime(item.start);
            endLabel.textContent = formatTime(item.end);
            
            // remove hte lyric from list
            // user then readds it as the edited version
            // render again
            markedLyrics.splice(idx,1);
            renderMarkedLyrics();
          };
          li.appendChild(editBtn);

          // delete button
          const delBtn = document.createElement("button");
          delBtn.textContent = "Delete";
          // remove lyric from list and rerender
          delBtn.onclick = () => { 
            markedLyrics.splice(idx,1); 
            renderMarkedLyrics(); 
          };
          li.appendChild(delBtn);

          // all the above creates the list with text and buttons, now add
          markedLyricsList.appendChild(li);
        });
      }

      // button to add a lyric
      addLyricBtn.addEventListener("click", () => {
        // get stsart and end from sliders
        const start = parseFloat(startSlider.value);
        const end = parseFloat(endSlider.value);
        // get lyric from input (also remove extra space)
        const lyric = newLyricInput.value.trim();

        // vailidation (in case they put nothing or somehow get the end slider before start)
        if (!lyric) return alert("please enter a lyric");
        if (end <= start) return alert("end must be after start");

        // add ot marked lyrics array
        markedLyrics.push({start, end, lyric});
        // sort by start time
        markedLyrics.sort((a,b)=>a.start-b.start);
        // update and clear the input
        renderMarkedLyrics();
        newLyricInput.value = "";
      });

      // get metadata, u need this for player.duration
      player.addEventListener("loadedmetadata", () => {
        // set the max for the sliders (where the sliders must stay between), 
        // and also default the sliders to the max for both start and end
        startSlider.max = player.duration;
        endSlider.max = player.duration;
        startSlider.value = 0;
        endSlider.value = player.duration;
        // update labels
        startLabel.textContent = formatTime(0);
        endLabel.textContent = formatTime(player.duration);
        durLabel.textContent = formatTime(player.duration);
      });

      // start slider
      startSlider.addEventListener("input", () => {
        // slider cant go beyond other slider
        if (+startSlider.value > +endSlider.value) startSlider.value = endSlider.value;
        // update label
        startLabel.textContent = formatTime(startSlider.value);
        // make playertime same as slider val
        player.currentTime = startSlider.value;
      });

      // end slider
      endSlider.addEventListener("input", () => {
        // slider cant go beyond other slider
        if (+endSlider.value < +startSlider.value) endSlider.value = startSlider.value;
        // update label
        endLabel.textContent = formatTime(endSlider.value);
        // make playertime same as slider val
        player.currentTime = endSlider.value;
      });

      // sec conversion to min and sec
      function formatTime(sec){
        sec = Number(sec);
        // mins is just the sec div by 60 rounded down
        const m = Math.floor(sec / 60);
        // sec is whatevers left over 
        const s = Math.floor(sec % 60);
        // return m:ss format
        return `${m}:${s.toString().padStart(2,"0")}`;
      }

      // format time for lrc file (mm:ss:hh) (hundredths)
      // same code as from the old markBtn
      function formatLrcTime(time) {
        // convert time to the mm ss hh format (keep 2 digits for all)
        const m = String(Math.floor(time / 60)).padStart(2, "0");
        const s = (time % 60).toFixed(2).padStart(5, "0");
        return `[${m}:${s}]`;
      }

      
      // update the lyric being shown based on time
      function updateCurrLyric(time) {
        // find what lyric active at time and show
        const current = markedLyrics.find(l=>time>=l.start && time<=l.end);
        currLyricDiv.textContent = current?current.lyric:"";
      }

      // double click end label for editing

      // listen for specifically double clicks
      startLabel.addEventListener("dblclick", () => {
        // ask user for the timestamp they wanna jump to but in mm:ss format
          const inputTime = prompt("enter start time (mm:ss):", startLabel.textContent);
          // if the user doesnt click cancel (otherwise nothing)
          if (inputTime !== null) {
            // split by ":" to separate teh mins and secs
              const parts = inputTime.split(":");
              // make sure theres exactly 2 parts
              if (parts.length === 2) {
                // convert the mins and secs to ints
                  const m = parseInt(parts[0], 10);
                  const s = parseInt(parts[1], 10);
                  // make sure m and s are nums
                  if (!isNaN(m) && !isNaN(s)) {
                      // total seconds (converting the mins to secs and adding to the existing secs)
                      const newTime = m * 60 + s;
                      // only do move it if its equal to or before the end time
                      if (newTime <= parseFloat(endSlider.value)) {
                        // move slider to new pos, change the label and also move media player to new pos
                        startSlider.value = newTime;
                        startLabel.textContent = formatTime(newTime);
                        player.currentTime = newTime;
                      } 
                      // error messages
                      else {
                          alert("start time must be before end time");
                      }
                  } 
                  else {
                      alert("time entered is invalid");
                  }
              } 
              else {
                  alert("please use mm:ss format");
              }
          }
      });

      // double click end label for editing
      // literally the same thing as the top lol just linked to the other label
      endLabel.addEventListener("dblclick", () => {
          const inputTime = prompt("enter end time (mm:ss):", endLabel.textContent);
          if (inputTime !== null) {
              const parts = inputTime.split(":");
              if (parts.length === 2) {
                  const m = parseInt(parts[0], 10);
                  const s = parseInt(parts[1], 10);
                  if (!isNaN(m) && !isNaN(s)) {
                      const newTime = m * 60 + s;
                      if (newTime >= parseFloat(startSlider.value)) {
                        endSlider.value = newTime;
                        endLabel.textContent = formatTime(newTime);
                        player.currentTime = newTime;
                      } 
                      else {
                          alert("end time must be before start time");
                      }
                  } 
                  else {
                      alert("time entered is invalid");
                  }
              } 
              else {
                  alert("please use mm:ss format");
              }
          }
      });