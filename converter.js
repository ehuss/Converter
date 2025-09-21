// XXX:

var ECON = {}

function set_feet(inches) {
	var ft = Math.floor(inches/12);
	var result = ft + '\' ';
	var inch_part = inches % 12;
	if (inch_part) {
		var fixed = inch_part.toFixed(3);
		if (fixed % 1) {
			// Check for exact multiple of 1/64.
			var fraction = (inch_part%1) / (1/64);
			if (!(fraction % 1)) {
				// This is probably a retarded way to find GCD.
				var denominator = 64;
				var numerator = fraction;
				while (!((numerator/2)%1)) {
					numerator /= 2;
					denominator /= 2;
				}
				result += Math.floor(inch_part) + ' ' + numerator + '/' + denominator + '"';
			} else {
				result += fixed + '"';
			}
		} else {
			result += inch_part + '"';
		}
	}

	$('#feet')[0].value = result;
}

function bad_value(value, what)
{
	if (value=="") {
		$('#mm')[0].value = '';
		$('#inches')[0].value = '';
		$('#feet')[0].value = '';
	} else {
		if (what!='mm') {$('#mm')[0].value = '???';}
		if (what!='inches') {$('#inches')[0].value = '???';}
		if (what!='feet') {$('#feet')[0].value = '???';}
	}
	do_highlight(0,0);
}

function do_mm(input)
{
	var mm = parseFloat(input.value);

	if (isNaN(mm)) {
		bad_value(input.value, 'mm');
		return;
	}

	var inches = mm/25.4;

	// Set the form fields.
	$('#inches')[0].value = inches.toFixed(3);
	set_feet(inches);

	do_highlight(mm, inches);
}

function do_inches(input)
{
	var inches = 0;
	// Try fraction first.
	var parts = input.value.match(/(?:([\d]+)[\s]+)?([\d]+)\/([\d]+)/);
	if (parts) {
		var whole = parseInt(parts[1], 10);
		if (!whole) {
			whole = 0;
		}
		var numerator = parseInt(parts[2], 10);
		var denominator = parseInt(parts[3], 10);

		inches = whole + numerator/denominator;

	} else {
		inches = parseFloat(input.value);
		if (isNaN(inches)) {
			bad_value(input.value, 'inches');
			return;
		}
	}

	var mm = inches * 25.4;

	// Set the form fields.
	$('#mm')[0].value = mm.toFixed(3);
	set_feet(inches);

	do_highlight(mm, inches);
}

function do_feet(input)
{
	// Only handles fractions for now.
	var ft = parseFloat(input.value);

	if (isNaN(ft)) {
		bad_value(input.value, 'feet');
		return;
	}

	var inches = ft*12;
	var mm = inches*25.4;

	// Set the form fields.
	$('#mm')[0].value = mm.toFixed(3);
	$('#inches')[0].value = inches.toFixed(3);

	do_highlight(mm, inches);
	
}

function do_highlight(mm, inches)
{
	// Clear from last value.
	ECON.row.detach();
	if (ECON.highlighted_row) {
		ECON.highlighted_row.removeClass('fractable-row-special');
		ECON.highlighted_row = undefined;
	}

	// Recompute the table.
	computeRows(mm, inches);

	// If there was an exact match, no need to add a row.
	if (ECON.highlighted_row || inches==0) {
		return;
	}

	var sixty_fourths = Math.floor((inches%1)*64);

	// Fill out the special row.
	var inch_fixed = inches.toFixed(3);
	ECON.row.find('td:nth-child(1)').text(mm.toFixed(3));
	ECON.row.find('td:nth-child(2)').text(inch_fixed);

	// Find where the row should be inserted.
	$('#fractable tr:nth-child('+(sixty_fourths+1)+')').after(ECON.row);

	// Handle diff column.
	// Move up 3 rows, don't go into header.
	var diff_row = $(ECON.row);
	var econ_index = diff_row.index();
	for(i=diff_row.index(), count=0; i>1 && count<3; i--,count++) {
		diff_row = diff_row.prev();
	}
	for(i=0;i<7;i++) {
		if (diff_row) {
			if (diff_row.index() != econ_index) {
				var row_inch = diff_row.find('td:nth-child(2)').text();
				// XXX: Would prefer not to use rounded values here.
				var diff = parseFloat(row_inch) - inch_fixed;
				diff_row.find('td:nth-child(8)').text(diff.toFixed(3));
			}

			diff_row = diff_row.next();
		}
	}

}

function computeRows(mm, inches)
{
	if (isNaN(mm)) {
		mm = 0;
	}
	if (isNaN(inches)) {
		inches = 0;
	}

	var mm_multiple = Math.floor(mm / 25.4)*25.4;
	var in_multiple = Math.floor(inches);
	var prefix = '';
	if (in_multiple>1) {
		prefix = in_multiple+' ';
	}

	$('.fractable-row').each(function(index, e) {
		index += 1;
		var z = index/64;
		var mm_row = z*25.4 + mm_multiple;
		var in_row = in_multiple + z;
		var je = $(e);
		if (inches.toFixed(5) == in_row.toFixed(5)) {
			je.addClass('fractable-row-special');
			ECON.highlighted_row = je;
		}
		je.find('td:nth-child(1)').text(mm_row.toFixed(3));
		je.find('td:nth-child(2)').text(in_row.toFixed(3));
		je.find('td:nth-child(3)').text(prefix+index+'/64');
		if (!(index%2)) {
			je.find('td:nth-child(4)').text(prefix+index/2+'/32');
		}
		if (!(index%4)) {
			je.find('td:nth-child(5)').text(prefix+index/4+'/16');
		}
		if (!(index%8)) {
			je.find('td:nth-child(6)').text(prefix+index/8+'/8');
		}
		if (!(index%16)) {
			je.find('td:nth-child(7)').text(prefix+index/16+'/4');
		}
		je.find('td:nth-child(8)').text('');
	})
}

$(document).ready(function() {
	ECON.row = $('<tr class="fractable-row-special"><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>')
	$('#mm').keyup(function(event){
		do_mm(this);
	})
	$('#inches').keyup(function(event) {
		do_inches(this);
	})
	$('#feet').keyup(function(event) {
		do_feet(this);
	})
});
